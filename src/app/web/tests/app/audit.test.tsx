import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { App } from "@/App";
import { createAppStores } from "@/data/stores/index";
import { browserStorage } from "@/data/storage";
import { bissap, seedDraft, seedPrices } from "../helpers";
import { setViewport } from "../motionEnv";

/** Corrections de l'audit d'interface (DESIGN.md, journal du 2026-12-08). */
const CSS = readFileSync(resolve(__dirname, "../../src/styles.css"), "utf8");

describe("Lisibilité et cibles", () => {
  it("ne fige pas la taille de police : le réglage du navigateur s'applique", () => {
    expect(CSS).not.toMatch(/html\s*\{[^}]*font-size/);
  });

  it("la croix d'une feuille se nomme en français et mesure 44 px", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: /aide : volume|aide : ventes/i }));
    expect(screen.getByRole("button", { name: "Fermer" })).toHaveClass("size-11");
  });
});

describe("Navigation", () => {
  it("chaque entrée de la barre mobile montre son nom, et « Plus » mène à Mon activité", async () => {
    const user = userEvent.setup();
    render(<App />);
    const nav = within(screen.getByRole("navigation", { name: "Navigation principale" }));
    for (const name of ["Accueil", "Calculer", "Mes prix", "Plus"]) expect(nav.getByText(name)).toBeVisible();
    await user.click(nav.getByRole("button", { name: "Plus" }));
    expect(screen.getByRole("menuitem", { name: "Mon activité" })).toBeInTheDocument();
  });

  it("remonte en haut et change le titre d'onglet à chaque page", async () => {
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    const user = userEvent.setup();
    render(<App />);
    expect(document.title).toBe("Calculer un prix · Prix Malin");
    await user.click(screen.getByRole("link", { name: "Mes prix" }));
    expect(document.title).toBe("Mes prix · Prix Malin");
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("pas de bouton de thème sur mobile", () => {
    render(<App />);
    expect(screen.queryByRole("button", { name: /passer en mode/i })).not.toBeInTheDocument();
  });
});

describe("Saisie", () => {
  it("dit que la marge est plafonnée à 70 %", async () => {
    seedDraft(bissap());
    const user = userEvent.setup();
    render(<App />);
    const field = screen.getByLabelText(/marge en pourcentage/i);
    await user.clear(field);
    await user.type(field, "80");
    expect(screen.getByRole("alert")).toHaveTextContent("70 % au maximum");
    expect(field).toHaveValue("70");
  });

  it("montre le prix dans une barre sur mobile, pas sur bureau", () => {
    seedDraft(bissap());
    const { unmount } = render(<App />);
    expect(screen.getByTestId("price-bar")).toHaveTextContent("450");
    unmount();
    setViewport({ desktop: true });
    render(<App />);
    expect(screen.queryByTestId("price-bar")).not.toBeInTheDocument();
  });
});

describe("Suppressions annulables", () => {
  it("une ligne de coût supprimée revient avec « Annuler »", async () => {
    seedDraft(
      bissap({ coutDirect: { pertePct: 0, mode: "detail", total: null, lignes: [{ id: "a", label: "Sucre", quantity: 1, unitPrice: 210 }] } }),
    );
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Supprimer la ligne 1" }));
    expect(screen.queryByLabelText(/libellé de la ligne 1/i)).not.toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "Annuler" }));
    expect(screen.getByLabelText(/libellé de la ligne 1/i)).toHaveValue("Sucre");
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
  });

  it("un bilan supprimé revient avec « Annuler »", async () => {
    const [id] = seedPrices(["Bissap"]);
    const stores = createAppStores(browserStorage());
    const price = stores.prices.getState().prices.find((p) => p.id === id)!;
    stores.bilans.getState().record(price, "2026-11", { volume: 1800, priceExclVat: 450, unitCost: 210, fixedCosts: 220000 });
    stores.settings.getState().setNiveau(3);
    window.location.hash = "#/activite";
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Supprimer le bilan 2026-11" }));
    expect(screen.queryByTestId("bilan-line")).not.toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "Annuler" }));
    await waitFor(() => expect(screen.getByTestId("bilan-line")).toBeInTheDocument());
  });
});

describe("Suppressions annulables : matières, frais, charges et projection", () => {
  const undo = async (user: ReturnType<typeof userEvent.setup>) => {
    // Les messages précédents restent un instant à l'écran : leur « Annuler » est sans effet (remise unique).
    for (const button of await screen.findAllByRole("button", { name: "Annuler" })) await user.click(button);
  };

  it("matière, frais et charge décochée reviennent à leur place", async () => {
    seedDraft(
      bissap({
        matieres: [{ id: "m", label: "Sucre", prix: 25000, unite: "sac", rendement: 400 }],
        fraisVariables: [{ id: "f", label: "Gaz", montant: 30, par: "vente" }],
        chargesFixes: { mode: "detail", total: null, source: "propre", lignes: [{ id: "c", label: "Loyer", amount: 50000 }] },
      }),
    );
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Supprimer la matière 1" }));
    await undo(user);
    expect(screen.getByLabelText(/nom de la matière 1/i)).toHaveValue("Sucre");

    await user.click(screen.getByRole("button", { name: "Supprimer le frais 1" }));
    await undo(user);
    expect(screen.getByLabelText(/nom du frais 1/i)).toHaveValue("Gaz");

    await user.click(screen.getByRole("button", { name: "Loyer", pressed: true }));
    expect(screen.queryByLabelText("Montant : Loyer")).not.toBeInTheDocument();
    await undo(user);
    expect(screen.getByLabelText("Montant : Loyer")).toHaveDisplayValue(/^50\D000$/);
  });

  it("une charge partagée décochée revient", async () => {
    createAppStores(browserStorage()).activity.getState().addCharge({ label: "Loyer", amount: 50000 });
    window.location.hash = "#/activite";
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Loyer", pressed: true }));
    await undo(user);
    expect(screen.getByRole("button", { name: "Loyer", pressed: true })).toBeInTheDocument();
  });

  it("« Même chose chaque mois » s'annule", async () => {
    seedDraft(bissap());
    createAppStores(browserStorage()).settings.getState().setNiveau(2);
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Projeter mes 12 mois" }));
    const month = screen.getByLabelText("Ventes du mois 1");
    await user.clear(month);
    await user.type(month, "50");
    await user.click(screen.getByRole("button", { name: "Même chose chaque mois" }));
    await undo(user);
    expect(screen.getByLabelText("Ventes du mois 1")).toHaveValue("50");
  });
});

describe("Mouvement et prix", () => {
  it("la vidéo du hero se met en pause et repart", async () => {
    setViewport({});
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
    window.location.hash = "#/";
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Mettre la vidéo en pause" }));
    expect(pause).toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Relancer la vidéo" }));
    expect(play).toHaveBeenCalled();
  });

  it("« Voir le détail » mène au résultat", async () => {
    seedDraft(bissap());
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Voir le détail" }));
    expect(scroll).toHaveBeenCalled();
  });
});
