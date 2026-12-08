import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { App } from "@/App";
import { setViewport } from "../motionEnv";

/** Menus de la barre de site (DESIGN.md « Navigation principale ») : services, guides, comparer, mon espace. */
beforeEach(() => {
  localStorage.clear();
  setViewport({ desktop: true });
  window.location.hash = "#/";
});
const nav = () => screen.getByRole("navigation", { name: /principale/i });
const trigger = (name: string) => within(nav()).getByRole("button", { name });

describe("barre de site : les entrées", () => {
  it("propose Services, Guides, Mon espace (menus) et Comparer (lien), plus l'action", () => {
    render(<App />);
    expect(trigger("Services")).toHaveAttribute("aria-expanded", "false");
    expect(within(nav()).getByRole("link", { name: "Guides" })).toHaveAttribute("href", "#/comprendre");
    expect(trigger("Mon espace")).toHaveAttribute("aria-expanded", "false");
    expect(within(nav()).getByRole("link", { name: /comparer/i })).toHaveAttribute("href", "#/comparer");
    expect(screen.getByRole("link", { name: "Calculer un prix" })).toHaveAttribute("href", "#/calculer");
  });

  it("n'a plus de lien direct vers Mes prix, Mon activité ni Comprendre", () => {
    render(<App />);
    for (const name of ["Mes prix", "Mon activité", "Comprendre"]) {
      expect(within(nav()).queryByRole("link", { name })).not.toBeInTheDocument();
    }
  });

  it("annonce « Bientôt » sur Comparer", () => {
    render(<App />);
    expect(within(nav()).getByRole("link", { name: /comparer/i })).toHaveTextContent(/bientôt/i);
  });
});

describe("menu Services", () => {
  it("s'ouvre au clic et liste les services qui existent, avec leur adresse", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(trigger("Services"));
    expect(trigger("Services")).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: /prix conseillé/i })).toHaveAttribute("href", "#/calculer");
    expect(screen.getAllByRole("link", { name: /^mes prix/i })[0]).toHaveAttribute("href", "#/prix");
    expect(screen.getByRole("link", { name: /^mon activité/i })).toHaveAttribute("href", "#/activite");
  });

  it("montre les services à venir comme des éléments non cliquables, jamais comme des liens", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(trigger("Services"));
    for (const name of [/alertes de marge/i, /catalogue de produits/i]) {
      const soon = screen.getByText(name).closest("[aria-disabled]");
      expect(soon).toHaveAttribute("aria-disabled", "true");
      expect(soon).toHaveTextContent(/bientôt/i);
      expect(screen.queryByRole("link", { name })).not.toBeInTheDocument();
    }
  });

  it("se ferme avec Échap", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(trigger("Services"));
    await waitFor(() => expect(trigger("Services")).toHaveAttribute("aria-expanded", "true"));
    // Radix ouvre aussi au survol après un court délai : on le laisse passer, sinon il rouvrirait le menu après Échap.
    await new Promise((resolve) => setTimeout(resolve, 350));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger("Services")).toHaveAttribute("aria-expanded", "false"));
  });

  it("s'ouvre aussi au clavier", async () => {
    const user = userEvent.setup();
    render(<App />);
    trigger("Services").focus();
    await user.keyboard("{Enter}");
    expect(trigger("Services")).toHaveAttribute("aria-expanded", "true");
  });
});

describe("menu Mon espace", () => {
  it("donne les Préférences, et annonce le compte comme à venir", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(trigger("Mon espace"));
    const header = within(screen.getByRole("navigation", { name: "Navigation principale" }));
    expect(header.getByRole("link", { name: /^préférences/i })).toHaveAttribute("href", "#/reglages");
    const account = screen.getByText(/compte et synchronisation/i).closest("[aria-disabled]");
    expect(account).toHaveAttribute("aria-disabled", "true");
    expect(account).toHaveTextContent(/bientôt/i);
  });
});

describe("page Comparer", () => {
  it("explique le principe et les garanties, sans formulaire", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(within(nav()).getByRole("link", { name: /comparer/i }));
    expect(screen.getByRole("heading", { level: 1, name: /comparer/i })).toBeInTheDocument();
    expect(screen.getByText(/seulement avec votre accord/i)).toBeInTheDocument();
    expect(screen.getByText(/jamais vos coûts/i)).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
