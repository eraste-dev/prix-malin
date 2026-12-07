import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "../src/App";
import { seedPrices, seedSettings } from "./helpers";

/** Projection sur 12 mois (lot G3, RG-21) et récapitulatif des produits (RG-20). Bissap de docs/03. */
async function openProjection(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/coûts directs/i), "210");
  await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
  await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
  await user.click(screen.getByRole("button", { name: /projeter mes 12 mois/i }));
}

describe("Projeter mes 12 mois", () => {
  beforeEach(() => seedSettings({ niveau: 2 }));

  it("est replié par défaut", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText(/coûts directs/i), "210");
    await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
    await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
    expect(screen.getByRole("button", { name: /projeter mes 12 mois/i })).toHaveAttribute("aria-expanded", "false");
  });

  it("par défaut 100 % chaque mois : 3 012 000 F sur l'année, premier mois bénéficiaire = mois 1", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openProjection(user);
    const summary = screen.getByTestId("projection-summary");
    expect(summary).toHaveTextContent(/3\D012\D000/);
    expect(summary).toHaveTextContent(/le mois 1/);
    expect(screen.getByTestId("projection-month-1")).toHaveTextContent(/251\D000/);
  });

  it("propose douze mois de saisie", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openProjection(user);
    expect(screen.getByLabelText("Ventes du mois 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Ventes du mois 12")).toBeInTheDocument();
  });

  it("à la main, en %, un mois à 0 % perd les charges fixes (−220 000 F) et décale le premier mois bénéficiaire", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openProjection(user);
    const first = screen.getByLabelText("Ventes du mois 1");
    await user.clear(first);
    await user.type(first, "0");
    expect(screen.getByTestId("projection-month-1")).toHaveTextContent(/−220\D000/);
    expect(screen.getByTestId("projection-summary")).toHaveTextContent(/le mois 2/);
  });

  it("passer en ventes convertit : 100 % de 2 000 devient 2 000", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openProjection(user);
    await user.click(within(screen.getByRole("radiogroup", { name: /saisie de la projection/i })).getByRole("radio", { name: /en ventes/i }));
    expect((screen.getByLabelText("Ventes du mois 1") as HTMLInputElement).value.replace(/\D/g, "")).toBe("2000");
    expect(screen.getByTestId("projection-summary")).toHaveTextContent(/3\D012\D000/);
  });

  it("« Même chose chaque mois » remet toutes les valeurs au volume habituel", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openProjection(user);
    const first = screen.getByLabelText("Ventes du mois 1");
    await user.clear(first);
    await user.type(first, "10");
    await user.click(screen.getByRole("button", { name: /même chose chaque mois/i }));
    expect(screen.getByLabelText("Ventes du mois 1")).toHaveValue("100");
  });

  it("des ventes trop basses : aucun mois bénéficiaire", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openProjection(user);
    for (let month = 1; month <= 12; month += 1) {
      const field = screen.getByLabelText(`Ventes du mois ${month}`);
      await user.clear(field);
      await user.type(field, "5");
    }
    expect(screen.getByTestId("projection-summary")).toHaveTextContent(/aucun mois ne dégage de bénéfice/i);
  });

  it("est absent au niveau 1", () => {
    seedSettings({ niveau: 1 });
    render(<App />);
    expect(screen.queryByRole("button", { name: /projeter mes 12 mois/i })).not.toBeInTheDocument();
  });
});

describe("Mon activité : qui paie mes charges ?", () => {
  function openActivity() {
    window.location.hash = "#/activite";
    render(<App />);
  }

  it("niveau 2 : liste les produits par contribution avec leur part et la marge moyenne", () => {
    seedSettings({ niveau: 2 });
    seedPrices(["Bissap"]);
    openActivity();
    expect(screen.getByRole("region", { name: /qui paie mes charges/i })).toBeInTheDocument();
    expect(screen.getByTestId("portfolio")).toHaveTextContent(/Bissap/);
    expect(screen.getByTestId("portfolio")).toHaveTextContent(/471\D000 F · 100 %/);
    expect(screen.getByTestId("portfolio-margin")).toHaveTextContent(/52,3 F/);
  });

  it("niveau 1 : section absente", () => {
    seedPrices(["Bissap"]);
    openActivity();
    expect(screen.queryByRole("region", { name: /qui paie mes charges/i })).not.toBeInTheDocument();
  });

  it("niveau 2 sans prix enregistré : section absente", () => {
    seedSettings({ niveau: 2 });
    openActivity();
    expect(screen.queryByRole("region", { name: /qui paie mes charges/i })).not.toBeInTheDocument();
  });
});
