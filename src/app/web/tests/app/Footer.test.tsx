import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "@/App";
import { setViewport } from "../motionEnv";

/** Pied de page (DESIGN.md « Pied de page ») : liens utiles dont « Préférences », et l'installation de l'app. */
beforeEach(() => {
  localStorage.clear();
  setViewport({ desktop: true });
  window.location.hash = "#/";
});
const footer = () => screen.getByRole("contentinfo");

describe("pied de page", () => {
  it("existe sur l'accueil, avec ses colonnes de liens", () => {
    render(<App />);
    const links = within(footer());
    expect(links.getByRole("heading", { name: "Outils" })).toBeInTheDocument();
    expect(links.getByRole("heading", { name: "Ressources" })).toBeInTheDocument();
    expect(links.getByRole("heading", { name: "Liens utiles" })).toBeInTheDocument();
    expect(links.getByRole("link", { name: "Mes prix enregistrés" })).toHaveAttribute("href", "#/prix");
    expect(links.getByRole("link", { name: "Charges partagées" })).toHaveAttribute("href", "#/activite");
  });

  it("« Préférences » (ex-Réglages) est dans les liens utiles, et plus dans la barre du haut", () => {
    render(<App />);
    expect(within(footer()).getByRole("link", { name: "Préférences" })).toHaveAttribute("href", "#/reglages");
    const nav = screen.getByRole("navigation", { name: /principale/i });
    expect(within(nav).queryByRole("link", { name: /réglages|préférences/i })).not.toBeInTheDocument();
  });

  it("propose trois articles de Comprendre", () => {
    render(<App />);
    const resources = within(footer()).getAllByRole("link").filter((link) => link.getAttribute("href")?.startsWith("#/comprendre/"));
    expect(resources).toHaveLength(3);
  });

  it("n'a ni réseau social ni infolettre (le produit n'en a pas)", () => {
    render(<App />);
    expect(within(footer()).queryByRole("textbox")).not.toBeInTheDocument();
    expect(within(footer()).queryByRole("link", { name: /facebook|instagram|tiktok|linkedin/i })).not.toBeInTheDocument();
  });

  it("est absent de l'écran Calculer et de l'exemple guidé (écrans de tâche)", () => {
    window.location.hash = "#/calculer";
    const { unmount } = render(<App />);
    expect(screen.queryByRole("contentinfo")).not.toBeInTheDocument();
    unmount();
    window.location.hash = "#/exemple";
    render(<App />);
    expect(screen.queryByRole("contentinfo")).not.toBeInTheDocument();
  });

  it("est présent sur les autres pages", () => {
    window.location.hash = "#/prix";
    render(<App />);
    expect(footer()).toBeInTheDocument();
  });
});

describe("installer l'application", () => {
  it("sans proposition du navigateur, donne la consigne « Ajouter à l'écran d'accueil »", () => {
    window.location.hash = "#/prix";
    render(<App />);
    expect(within(footer()).getByText(/ajouter à l'écran d'accueil/i)).toBeInTheDocument();
    expect(within(footer()).queryByRole("button", { name: /installer l'application/i })).not.toBeInTheDocument();
  });

  it("quand le navigateur propose l'installation, un bouton la déclenche", async () => {
    const user = userEvent.setup();
    window.location.hash = "#/prix";
    render(<App />);
    const prompt = vi.fn(() => Promise.resolve());
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt,
      userChoice: Promise.resolve({ outcome: "accepted" as const }),
    });

    act(() => {
      window.dispatchEvent(event);
    });
    await user.click(within(footer()).getByRole("button", { name: /installer l'application/i }));

    expect(event.defaultPrevented).toBe(true);
    expect(prompt).toHaveBeenCalledOnce();
  });

  it("est masqué quand l'app est déjà installée (mode autonome)", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("display-mode: standalone") || query.includes("min-width: 1024px"),
      media: query,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
    }));
    render(<App />);
    expect(within(footer()).queryByText(/ajouter à l'écran d'accueil/i)).not.toBeInTheDocument();
    expect(within(footer()).queryByRole("heading", { name: /gardez prix malin/i })).not.toBeInTheDocument();
  });
});

describe("invitation à installer sur l'Accueil", () => {
  it("vit dans l'appel final, une seule fois, et le pied de page ne la répète pas", () => {
    window.location.hash = "#/";
    render(<App />);
    expect(within(footer()).queryByText(/ajouter à l'écran d'accueil/i)).not.toBeInTheDocument();
    expect(screen.getAllByText(/ajouter à l'écran d'accueil/i)).toHaveLength(1);
  });
});
