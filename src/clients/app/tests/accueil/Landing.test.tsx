import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "@/App";
import { seedPrices } from "../helpers";

/** Ces tests vérifient l'illustration de repli : on rend l'accueil sans les médias réels. */
vi.mock("@/features/accueil/landing/media", () => ({ LANDING_MEDIA: { hero: undefined, field: undefined } }));


/** Accueil en landing (DESIGN.md « Accueil = landing ») : une page qui donne envie, puis qui sert. */
beforeEach(() => {
  localStorage.clear();
  window.location.hash = "#/";
});

const section = (name: RegExp | string) => screen.getByRole("region", { name });

describe("premier lancement", () => {
  it("n'est plus redirigé vers l'onboarding : la landing s'affiche", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: /vendez au bon prix/i })).toBeInTheDocument();
    expect(window.location.hash).toBe("#/");
  });

  it("garde la présentation en 3 écrans à portée, sous forme de lien", () => {
    render(<App />);
    const final = section(/prêt à fixer votre prix/i);
    expect(within(final).getByRole("link", { name: /présentation en 3 écrans/i })).toHaveAttribute("href", "#/bienvenue");
  });
});

describe("hero", () => {
  it("n'a qu'une action principale et une secondaire", () => {
    render(<App />);
    expect(screen.getByRole("button", { name: "Calculer un prix" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tester mon prix actuel" })).toBeInTheDocument();
  });

  it("montre l'étal illustré tant qu'aucun média n'est fourni (jamais une boîte vide)", () => {
    render(<App />);
    expect(screen.getByRole("img", { name: /étal/i })).toBeInTheDocument();
  });

  it("branche la vidéo du hero et la photo « sur le terrain » déclarées dans media.ts", async () => {
    const real = await vi.importActual<typeof import("@/features/accueil/landing/media")>("@/features/accueil/landing/media");
    expect(real.LANDING_MEDIA.hero?.kind).toBe("video");
    expect(real.LANDING_MEDIA.field?.kind).toBe("image");
  });

  it("« Calculer un prix » ouvre un calcul vierge", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Calculer un prix" }));
    expect(window.location.hash).toBe("#/calculer");
  });
});

describe("sections", () => {
  it("annonce trois faits vérifiables", () => {
    render(<App />);
    const facts = within(section(/pensé pour le marché/i)).getAllByRole("listitem");
    expect(facts).toHaveLength(3);
    expect(facts[0]).toHaveTextContent(/sans internet/i);
    expect(facts[1]).toHaveTextContent(/aucun compte/i);
    expect(facts[2]).toHaveTextContent(/restent chez vous/i);
  });

  it("explique le parcours en trois étapes numérotées", () => {
    render(<App />);
    const steps = within(section(/comment ça marche/i)).getAllByRole("listitem");
    expect(steps).toHaveLength(3);
    expect(steps[0]).toHaveTextContent(/1/);
    expect(steps[2]).toHaveTextContent(/lisez votre prix/i);
  });

  it("montre la vraie carte résultat de l'exemple du bissap, avec le choix des exemples", () => {
    render(<App />);
    const preview = section(/un prix, et pourquoi/i);
    expect(within(preview).getByRole("group", { name: /exemples de prix/i })).toBeInTheDocument();
    expect(within(preview).getByRole("button", { name: "Jus de bissap" })).toHaveAttribute("aria-pressed", "true");
    expect(within(preview).getByRole("region", { name: /prix conseillé/i })).toHaveTextContent(/450/);
    expect(within(preview).getByRole("link", { name: /exemple guidé/i })).toHaveAttribute("href", "#/exemple");
  });

  it("présente les bénéfices en blocs, avec un lien vers chaque écran concerné", () => {
    render(<App />);
    const benefits = section(/ce que vous gardez en main/i);
    expect(within(benefits).getByRole("link", { name: /carnet de prix/i })).toHaveAttribute("href", "#/prix");
    expect(within(benefits).getByRole("link", { name: /charges, une seule fois/i })).toHaveAttribute("href", "#/activite");
    expect(within(benefits).getByRole("link", { name: /articles pour comprendre/i })).toHaveAttribute("href", "#/comprendre");
  });

  it("propose trois articles de Comprendre sur le terrain", () => {
    render(<App />);
    const field = section(/des mots simples/i);
    const links = within(field).getAllByRole("link", { name: /.+/ });
    expect(links).toHaveLength(3);
    for (const link of links) expect(link.getAttribute("href")).toMatch(/^#\/comprendre\//);
  });
});

describe("questions fréquentes", () => {
  it("ouvre la première réponse, et une seule à la fois", async () => {
    const user = userEvent.setup();
    render(<App />);
    const faq = section(/questions fréquentes/i);
    const question = within(faq).getByRole("button", { name: /envoyés quelque part/i });
    expect(question).toHaveAttribute("aria-expanded", "false");
    expect(within(faq).queryByText(/restent sur votre téléphone/i)).not.toBeInTheDocument();

    await user.click(question);

    expect(question).toHaveAttribute("aria-expanded", "true");
    expect(within(faq).getByText(/restent sur votre téléphone/i)).toBeVisible();
    expect(within(faq).queryByText(/les calculs se font/i)).not.toBeInTheDocument();
  });
});

describe("appel final", () => {
  it("« Calculer mon premier prix » ouvre Calculer", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(within(section(/prêt à fixer votre prix/i)).getByRole("button", { name: "Calculer mon premier prix" }));
    expect(window.location.hash).toBe("#/calculer");
  });
});

describe("travail de l'utilisateur", () => {
  it("sans prix enregistré, pas de section « Mes derniers prix »", () => {
    render(<App />);
    expect(screen.queryByRole("region", { name: /mes derniers prix/i })).not.toBeInTheDocument();
  });

  it("avec des prix enregistrés, « Mes derniers prix » apparaît", () => {
    seedPrices(["Jus de bissap"]);
    render(<App />);
    expect(within(section(/mes derniers prix/i)).getByText("Jus de bissap")).toBeInTheDocument();
  });
});
