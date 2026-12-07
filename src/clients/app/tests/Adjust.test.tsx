import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";

/** Panneau « Ajuster » de l'écran Résultat (docs/15 E06, niveau 2). Marge : RG-04. Frais : Q-07. */
async function fillBissap(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/coûts directs/i), "210");
  await user.type(screen.getByLabelText(/charges fixes du mois/i), "220000");
  await user.type(screen.getByLabelText(/ventes par mois/i), "2000");
}

const marginGroup = () => screen.getByRole("radiogroup", { name: /marge/i });
const feeGroup = () => screen.getByRole("radiogroup", { name: /frais de paiement/i });

describe("Ajuster le prix (résultat)", () => {
  it("n'affiche pas le panneau tant qu'il n'y a pas de prix", () => {
    render(<App />);
    expect(screen.queryByRole("radiogroup", { name: /marge/i })).not.toBeInTheDocument();
  });

  it("propose 10, 20, 30 et 40 % de marge, et indique la marge actuelle (25 %)", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);

    const group = within(marginGroup());
    for (const pct of ["10 %", "20 %", "30 %", "40 %"]) {
      expect(group.getByRole("radio", { name: pct })).toBeInTheDocument();
    }
    expect(screen.getByTestId("margin-current")).toHaveTextContent("25 %");
  });

  it("recalcule le prix quand on choisit une marge plus faible", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    expect(screen.getByTestId("price")).toHaveTextContent("450");

    await user.click(within(marginGroup()).getByRole("radio", { name: "10 %" }));

    expect(screen.getByTestId("price")).toHaveTextContent("375");
    expect(within(marginGroup()).getByRole("radio", { name: "10 %" })).toBeChecked();
  });

  it("choisit Mobile Money (1 %) par défaut et recalcule avec des frais nuls en espèces", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    const fees = within(feeGroup());
    expect(fees.getByRole("radio", { name: /mobile money/i })).toBeChecked();
    expect(screen.getByTestId("break-even")).toHaveTextContent("935");

    await user.click(fees.getByRole("radio", { name: /espèces/i }));

    expect(fees.getByRole("radio", { name: /espèces/i })).toBeChecked();
    expect(screen.getByTestId("break-even")).toHaveTextContent("917");
  });

  it("garde les réglages quand une saisie change", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    await user.click(within(marginGroup()).getByRole("radio", { name: "10 %" }));

    await user.clear(screen.getByLabelText(/ventes par mois/i));
    await user.type(screen.getByLabelText(/ventes par mois/i), "4000");

    expect(within(marginGroup()).getByRole("radio", { name: "10 %" })).toBeChecked();
  });
});

describe("Ajuster : marge en montant fixe (RG-25) et taux de TVA (RG-06)", () => {
  const marginMode = () => screen.getByRole("radiogroup", { name: /pourcentage ou montant/i });

  it("propose la marge en % par défaut ; choisir « En F » remplace les pastilles par un champ en F", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    expect(within(marginMode()).getByRole("radio", { name: /en %/i })).toBeChecked();

    await user.click(within(marginMode()).getByRole("radio", { name: /en f/i }));

    expect(screen.queryByRole("radiogroup", { name: /^marge$/i })).not.toBeInTheDocument();
    expect(screen.getByLabelText(/montant que vous gardez/i)).toBeInTheDocument();
  });

  it("avec 150 F de marge, le bissap passe à 475 F (320 + 150, frais 1 %, arrondi 25)", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    await user.click(within(marginMode()).getByRole("radio", { name: /en f/i }));

    await user.type(screen.getByLabelText(/montant que vous gardez/i), "150");

    expect(screen.getByTestId("price")).toHaveTextContent("475");
  });

  it("revenir à « En % » retrouve le prix à 25 % (450 F) sans perdre le montant saisi", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    await user.click(within(marginMode()).getByRole("radio", { name: /en f/i }));
    await user.type(screen.getByLabelText(/montant que vous gardez/i), "150");

    await user.click(within(marginMode()).getByRole("radio", { name: /en %/i }));
    expect(screen.getByTestId("price")).toHaveTextContent("450");

    await user.click(within(marginMode()).getByRole("radio", { name: /en f/i }));
    expect(screen.getByLabelText(/montant que vous gardez/i)).toHaveValue("150");
  });

  it("le taux de TVA apparaît avec la TVA, vaut 18 % et se modifie ; le prix TTC suit", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    expect(screen.queryByLabelText(/taux de tva/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: /tva/i }));
    const rate = screen.getByLabelText(/taux de tva/i);
    expect(rate).toHaveValue("18");
    expect(screen.getByTestId("price-other")).toHaveTextContent("531");

    await user.clear(rate);
    await user.type(rate, "10");

    expect(screen.getByTestId("price-other")).toHaveTextContent("495");
  });

  it("le libellé de l'interrupteur affiche le taux courant", async () => {
    const user = userEvent.setup();
    render(<App />);
    await fillBissap(user);
    expect(screen.getByRole("switch", { name: /ajouter la tva \(18 %\)/i })).toBeInTheDocument();
    await user.click(screen.getByRole("switch", { name: /tva/i }));
    await user.clear(screen.getByLabelText(/taux de tva/i));
    await user.type(screen.getByLabelText(/taux de tva/i), "10");
    expect(screen.getByRole("switch", { name: /ajouter la tva \(10 %\)/i })).toBeInTheDocument();
  });
});
