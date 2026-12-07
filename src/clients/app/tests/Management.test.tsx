import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "../src/App";
import { seedSettings } from "./helpers";

/** Panneau « Piloter mon prix » (lot G1) : pertes RG-13, remise RG-16, coût cible RG-17, « et si ? » RG-18, seuil RG-19. Bissap de docs/03. */
async function openPanel(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/coûts directs/i), "210");
  await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
  await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
  await user.click(screen.getByRole("button", { name: /piloter mon prix/i }));
}
const group = (name: RegExp) => within(screen.getByRole("radiogroup", { name }));

describe("Piloter mon prix", () => {
  beforeEach(() => seedSettings({ niveau: 2 }));

  it("n'apparaît pas tant qu'il n'y a pas de prix", () => {
    render(<App />);
    expect(screen.queryByRole("button", { name: /piloter mon prix/i })).not.toBeInTheDocument();
  });

  it("est replié par défaut, puis se déplie et se replie", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText(/coûts directs/i), "210");
    await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
    await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
    const toggle = screen.getByRole("button", { name: /piloter mon prix/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("radiogroup", { name: /part perdue/i })).toBeInTheDocument();
  });

  it("seuil détaillé : 935 ventes, 420 750 F, environ 15 jours, 53 % de marge de sécurité", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    const seuil = screen.getByTestId("threshold-detail");
    expect(seuil).toHaveTextContent(/935/);
    expect(seuil).toHaveTextContent(/420\D750/);
    expect(seuil).toHaveTextContent(/15 jours/);
    expect(seuil).toHaveTextContent(/53 %/);
  });

  it("pertes : 10 % font passer le coût direct de 210 à 233,33 F et le prix monte", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    expect(screen.getByTestId("price")).toHaveTextContent("450");

    await user.click(group(/part perdue/i).getByRole("radio", { name: "10 %" }));

    expect(screen.getByTestId("loss-effect")).toHaveTextContent(/233,33/);
    expect(screen.getByTestId("loss-effect")).toHaveTextContent(/210/);
    expect(Number(screen.getByTestId("price").textContent?.replace(/\D/g, "").slice(0, 3))).toBeGreaterThan(450);
  });

  it("remise : 10 % sur 450 F demandent 2 467 ventes, soit 23 % de plus", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    expect(screen.getByTestId("discount-effect")).toHaveTextContent(/choisissez une remise/i);

    await user.click(group(/^remise$/i).getByRole("radio", { name: "10 %" }));

    expect(screen.getByTestId("discount-effect")).toHaveTextContent(/2\D?467/);
    expect(screen.getByTestId("discount-effect")).toHaveTextContent(/23 %/);
  });

  it("remise de 50 % : il reste 12,75 F par vente, il faudrait vendre près de 19 fois plus", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    await user.click(group(/^remise$/i).getByRole("radio", { name: "50 %" }));
    expect(screen.getByTestId("discount-effect")).toHaveTextContent(/1\D?747 % de ventes en plus/);
  });

  it("coût cible : demande d'abord le prix du concurrent", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    expect(screen.getByTestId("target-effect")).toHaveTextContent(/prix du concurrent/i);
  });

  it("coût cible : concurrent à 400 F, coût direct maximal 186 F, 24 F à négocier", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText(/coûts directs/i), "210");
    await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
    await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
    await user.type(screen.getByLabelText(/prix du concurrent/i), "400");
    await user.click(screen.getByRole("button", { name: /piloter mon prix/i }));

    expect(screen.getByTestId("target-effect")).toHaveTextContent(/186/);
    expect(screen.getByTestId("target-effect")).toHaveTextContent(/24 F/);
  });

  it("et si : achats +10 % font passer le bénéfice de 251 000 à 209 000 F", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    expect(screen.getByTestId("whatif-effect")).toHaveTextContent(/251\D000/);

    await user.click(group(/hausse des achats/i).getByRole("radio", { name: "+10 %" }));

    expect(screen.getByTestId("whatif-effect")).toHaveTextContent(/209\D000/);
  });

  it("et si : ventes −20 % donnent 156 800 F", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openPanel(user);
    await user.click(group(/baisse des ventes/i).getByRole("radio", { name: "−20 %" }));
    expect(screen.getByTestId("whatif-effect")).toHaveTextContent(/156\D800/);
  });
});

describe("Piloter mon prix : niveaux de lecture (lot G2, Q-38)", () => {
  async function fillBissap(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText(/coûts directs/i), "210");
    await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
    await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
  }

  it("au niveau 1 (par défaut), le pilotage est absent ; un lien le propose", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    expect(screen.queryByRole("button", { name: /piloter mon prix/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /plus d'outils/i })).toBeInTheDocument();
  });

  it("« Plus d'outils » passe au niveau 2 et affiche le pilotage", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    await user.click(screen.getByRole("button", { name: /plus d'outils/i }));
    expect(screen.getByRole("button", { name: /piloter mon prix/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /plus d'outils/i })).not.toBeInTheDocument();
  });
});
