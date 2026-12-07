import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";
import { seedPrices, seedSettings } from "./helpers";

function openActivity() {
  window.location.hash = "#/activite";
  render(<App />);
}

describe("Bilan du mois (lot G4)", () => {
  it("n'apparaît pas avant le niveau « Mon pilotage »", () => {
    seedSettings({ niveau: 2 });
    openActivity();
    expect(screen.queryByRole("region", { name: /bilan du mois/i })).not.toBeInTheDocument();
  });

  it("demande d'abord un prix enregistré", () => {
    seedSettings({ niveau: 3 });
    openActivity();
    expect(screen.getByText(/enregistrez d'abord un prix/i)).toBeInTheDocument();
  });

  it("enregistre un bilan et montre l'écart avec ses quatre causes", async () => {
    const user = userEvent.setup();
    seedSettings({ niveau: 3 });
    seedPrices(["Bissap"]);
    openActivity();
    const save = screen.getByRole("button", { name: /enregistrer le bilan/i });
    expect(save).toBeDisabled();
    await user.type(screen.getByLabelText(/ventes réelles/i), "1500");
    await user.type(screen.getByLabelText(/prix réellement pratiqué/i), "400");
    await user.type(screen.getByLabelText(/coût réel par unité/i), "230");
    await user.type(screen.getByLabelText(/charges réelles/i), "230000");
    await user.click(save);
    const line = within(await screen.findByTestId("bilan-line"));
    expect(screen.getByTestId("bilan-gap")).toHaveTextContent(/écart/i);
    for (const cause of [/ventes/i, /prix pratiqué/i, /coût d'achat/i, /charges du mois/i]) {
      expect(line.getAllByText(cause).length).toBeGreaterThan(0);
    }
    await user.click(line.getByRole("button", { name: /supprimer le bilan/i }));
    expect(screen.queryByTestId("bilan-line")).not.toBeInTheDocument();
  });
});
