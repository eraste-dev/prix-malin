import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";
import { seedSettings } from "./helpers";

/** Niveau de lecture et TVA par défaut dans Réglages (lot G2, Q-34, Q-38). */
function openSettings() {
  window.location.hash = "#/reglages";
  render(<App />);
}

describe("Réglages : niveau de détail", () => {
  it("propose trois niveaux, le premier sélectionné", () => {
    openSettings();
    const group = within(screen.getByRole("radiogroup", { name: /niveau de détail/i }));
    expect(group.getByRole("radio", { name: /mon prix/i })).toBeChecked();
    expect(group.getByRole("radio", { name: /mes marges/i })).not.toBeChecked();
    expect(group.getByRole("radio", { name: /mon pilotage/i })).not.toBeChecked();
  });

  it("choisir « Mes marges » est retenu et décrit", async () => {
    const user = userEvent.setup();
    openSettings();
    await user.click(screen.getByRole("radio", { name: /mes marges/i }));
    expect(screen.getByRole("radio", { name: /mes marges/i })).toBeChecked();
    expect(screen.getByTestId("level-help")).toHaveTextContent(/seuil|remise|marge/i);
  });

  it("garde le niveau choisi après un rechargement", () => {
    seedSettings({ niveau: 3 });
    openSettings();
    expect(screen.getByRole("radio", { name: /mon pilotage/i })).toBeChecked();
  });
});

describe("TVA par défaut", () => {
  it("se règle dans Réglages et s'applique quand on active la TVA sur un prix", async () => {
    const user = userEvent.setup();
    seedSettings({ tvaDefaut: 10 });
    window.location.hash = "#/calculer";
    render(<App />);
    await user.type(screen.getByLabelText(/coûts directs/i), "210");
    await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
    await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
    await user.click(screen.getByRole("switch", { name: /tva/i }));
    expect(screen.getByLabelText(/taux de tva/i)).toHaveValue("10");
  });

  it("le champ de Réglages enregistre le taux", async () => {
    const user = userEvent.setup();
    openSettings();
    const field = screen.getByLabelText(/taux de tva par défaut/i);
    expect(field).toHaveValue("18");
    await user.clear(field);
    await user.type(field, "10");
    expect(field).toHaveValue("10");
  });
});
