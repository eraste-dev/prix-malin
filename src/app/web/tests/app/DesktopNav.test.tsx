import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "@/App";
import { setViewport } from "../motionEnv";

/** Barre de site à partir de `lg` (DESIGN.md « Navigation principale ») : logo, liens directs, thème, action. */
beforeEach(() => {
  localStorage.clear();
  setViewport({ desktop: true });
  window.location.hash = "#/";
});
const nav = () => screen.getByRole("navigation", { name: /principale/i });

describe("barre de site (lg)", () => {
  it("montre le logo qui ramène à l'accueil, puis les menus ; pas de menu « Plus »", () => {
    render(<App />);
    expect(within(nav()).getByRole("link", { name: /prix malin/i })).toHaveAttribute("href", "#/");
    expect(screen.queryByRole("button", { name: "Plus" })).not.toBeInTheDocument();
  });

  it("garde l'action principale à droite, vers Calculer", () => {
    render(<App />);
    expect(within(nav()).getByRole("link", { name: "Calculer un prix" })).toHaveAttribute("href", "#/calculer");
  });

  it("porte le bouton de thème, et un seul dans la page", () => {
    render(<App />);
    expect(within(nav()).getByRole("button", { name: /passer en mode/i })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /passer en mode/i })).toHaveLength(1);
  });

  it("marque la page courante par aria-current", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(within(nav()).getByRole("link", { name: /prix malin/i })).toHaveAttribute("aria-current", "page");
    await user.click(within(nav()).getByRole("link", { name: /comparer/i }));
    expect(within(nav()).getByRole("link", { name: /comparer/i })).toHaveAttribute("aria-current", "page");
  });

  it("est transparente sur le hero tant qu'on n'a pas défilé, pleine ensuite", () => {
    render(<App />);
    expect(document.querySelector("header[data-over-hero]")).toHaveAttribute("data-over-hero", "true");
    act(() => {
      Object.defineProperty(window, "scrollY", { value: 120, configurable: true });
      window.dispatchEvent(new Event("scroll"));
    });
    expect(document.querySelector("header[data-over-hero]")).toHaveAttribute("data-over-hero", "false");
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  });

  it("est pleine d'emblée sur les autres pages", () => {
    window.location.hash = "#/prix";
    render(<App />);
    expect(document.querySelector("header[data-over-hero]")).toHaveAttribute("data-over-hero", "false");
  });
});

describe("pilule mobile (< lg)", () => {
  it("reste inchangée : trois liens et « Plus »", () => {
    setViewport({ desktop: false });
    render(<App />);
    expect(screen.getByRole("button", { name: "Plus" })).toBeInTheDocument();
    expect(within(nav()).queryByRole("link", { name: "Calculer un prix" })).not.toBeInTheDocument();
  });
});
