import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";

/** Frais variables par vente (lot B, RG-26) et charges suggérées (lot B2). Bissap de docs/03. */
async function fillBissap(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/coûts directs/i), "210");
  await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
  await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
}

describe("Frais par vente (lot B1)", () => {
  it("est replié par défaut ; ouvert, il propose d'ajouter un frais", async () => {
    const user = userEvent.setup();
    render(<App />);
    const toggle = screen.getByRole("button", { name: /frais par vente/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /ajouter un frais/i })).toBeInTheDocument();
  });

  it("un frais de 30 F par vente fait passer le prix de 450 à 475 F (coût direct 240 F)", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    expect(screen.getByTestId("price")).toHaveTextContent("450");
    await user.click(screen.getByRole("button", { name: /frais par vente/i }));
    await user.click(screen.getByRole("button", { name: /ajouter un frais/i }));
    await user.type(screen.getByLabelText(/nom du frais 1/i), "Transport");
    await user.type(screen.getByLabelText(/montant du frais 1/i), "30");

    expect(screen.getByTestId("price")).toHaveTextContent("475");
    expect(screen.getByTestId("fees-per-sale")).toHaveTextContent(/30 F/);
  });

  it("un frais de 40 000 F par mois est réparti : 20 F par vente", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    await user.click(screen.getByRole("button", { name: /frais par vente/i }));
    await user.click(screen.getByRole("button", { name: /ajouter un frais/i }));
    await user.type(screen.getByLabelText(/montant du frais 1/i), "40000");
    await user.click(within(screen.getByRole("radiogroup", { name: /périodicité du frais 1/i })).getByRole("radio", { name: /par mois/i }));

    expect(screen.getByTestId("fees-per-sale")).toHaveTextContent(/20 F/);
    expect(screen.getByTestId("price")).toHaveTextContent("475");
  });

  it("supprimer le frais retrouve 450 F", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    await user.click(screen.getByRole("button", { name: /frais par vente/i }));
    await user.click(screen.getByRole("button", { name: /ajouter un frais/i }));
    await user.type(screen.getByLabelText(/montant du frais 1/i), "30");
    await user.click(screen.getByRole("button", { name: /supprimer le frais 1/i }));
    expect(screen.getByTestId("price")).toHaveTextContent("450");
  });
});

describe("Charges suggérées selon l'activité (lot B2)", () => {
  async function openChargeDetail(user: ReturnType<typeof userEvent.setup>) {
    await user.click(screen.getByRole("button", { name: /détailler mes charges/i }));
  }

  it("Je fabrique propose l'usure du matériel et l'énergie de production", async () => {
    const user = userEvent.setup();
    render(<App />);
    await openChargeDetail(user);
    for (const label of ["Internet", "Publicité", "Assurance", "Frais bancaires", "Patente et taxes", "Usure du matériel", "Énergie de production"]) {
      expect(screen.getByRole("button", { name: label })).toBeInTheDocument();
    }
  });

  it("Achat-revente ne propose pas l'énergie de production", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("radio", { name: /achat-revente/i }));
    await openChargeDetail(user);
    expect(screen.getByRole("button", { name: "Internet" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Énergie de production" })).not.toBeInTheDocument();
  });
});
