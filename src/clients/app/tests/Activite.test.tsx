import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "../src/App";
import { allocateShare, sharedShare, withSharedCharges } from "../src/lib/shared";
import { STORAGE_KEYS } from "../src/lib/storage";
import { bissap, seedPrices } from "./helpers";

/** Mon activité (E10, EXG-16) : saisir ses charges une seule fois, les répartir entre produits au prorata des ventes. */
const open = (hash = "#/activite") => {
  window.location.hash = hash;
};
const activityStore = () => JSON.parse(localStorage.getItem("pm:activity") ?? "null")?.state;

describe("sharedShare (répartition au prorata des ventes mensuelles, Q-27)", () => {
  it("un seul produit porte toutes les charges", () => {
    expect(sharedShare(220000, 2000, [])).toBe(220000);
  });

  it("deux produits de même volume se partagent les charges par moitié", () => {
    expect(sharedShare(220000, 2000, [2000])).toBe(110000);
  });

  it("répartit selon les ventes : 1 000 contre 3 000 → un quart des charges", () => {
    expect(sharedShare(100000, 1000, [3000])).toBe(25000);
  });

  it("sans volume, pas de part calculable", () => {
    expect(sharedShare(220000, null, [2000])).toBeNull();
  });
});

describe("allocateShare (part réglée à la main, Q-27)", () => {
  const auto = (volume: number) => ({ volume, percent: null });

  it("sans réglage, retombe sur le prorata des ventes", () => {
    expect(allocateShare(100000, auto(1000), [auto(3000)])).toBe(25000);
  });

  it("une part fixée à 50 % donne la moitié des charges, quelles que soient les ventes", () => {
    expect(allocateShare(100000, { volume: 1000, percent: 50 }, [auto(3000)])).toBe(50000);
  });

  it("les autres produits se partagent le reste au prorata de leurs ventes", () => {
    // 40 % fixés pour A : il reste 60 000 F, partagés 1 000 contre 3 000 entre B et C.
    expect(allocateShare(100000, auto(1000), [{ volume: 500, percent: 40 }, auto(3000)])).toBe(15000);
    expect(allocateShare(100000, auto(3000), [{ volume: 500, percent: 40 }, auto(1000)])).toBe(45000);
  });

  it("un produit réglé à la main n'a pas besoin de volume de ventes", () => {
    expect(allocateShare(100000, { volume: null, percent: 30 }, [auto(1000)])).toBe(30000);
  });

  it("sans volume ni réglage, pas de part calculable", () => {
    expect(allocateShare(100000, { volume: null, percent: null }, [auto(1000)])).toBeNull();
  });

  it("des parts fixées au-delà de 100 % sont ramenées à 100 % au total", () => {
    expect(allocateShare(100000, { volume: 1, percent: 80 }, [{ volume: 1, percent: 80 }])).toBe(50000);
  });

  it("0 % est un réglage valable : le produit ne porte rien", () => {
    expect(allocateShare(100000, { volume: 1000, percent: 0 }, [auto(1000)])).toBe(0);
  });
});

describe("withSharedCharges", () => {
  const shared = { ...bissap(), chargesFixes: { mode: "total" as const, total: 1, lignes: [], source: "activite" as const } };

  it("remplace les charges propres par la part des charges partagées", () => {
    const calcul = withSharedCharges(shared, 220000, [{ volume: 2000, percent: null }]);
    expect(calcul.chargesFixes).toMatchObject({ mode: "total", total: 110000, source: "activite" });
  });

  it("ne touche pas un calcul qui garde ses charges propres", () => {
    const own = bissap();
    expect(withSharedCharges(own, 220000, [{ volume: 2000, percent: null }])).toBe(own);
  });

  it("sans charges partagées saisies, garde le calcul tel quel", () => {
    expect(withSharedCharges(shared, 0, [{ volume: 2000, percent: null }])).toBe(shared);
  });
});

describe("page Mon activité", () => {
  it("explique le principe et propose les charges courantes", () => {
    open();
    render(<App />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/mon activité/i);
    expect(screen.getByText(/une seule fois/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Loyer", pressed: false })).toBeInTheDocument();
  });

  it("enregistre les charges partagées et garde le total", async () => {
    const user = userEvent.setup();
    open();
    const first = render(<App />);
    await user.click(screen.getByRole("button", { name: "Loyer" }));
    await user.type(screen.getByLabelText(/montant : loyer/i), "100000");
    await user.click(screen.getByRole("button", { name: "Ma rémunération" }));
    await user.type(screen.getByLabelText(/montant : ma rémunération/i), "120000");
    expect(screen.getByTestId("charges-total")).toHaveTextContent("220");
    first.unmount();

    render(<App />);

    // Le séparateur de milliers de fr-FR est une espace fine insécable.
    expect((screen.getByLabelText(/montant : loyer/i) as HTMLInputElement).value).toMatch(/^100\D000$/);
    expect(activityStore().charges).toHaveLength(2);
  });

  it("montre la part de chaque produit enregistré, au prorata de ses ventes", async () => {
    const user = userEvent.setup();
    seedPrices(["Bissap"], { volume: 1000 });
    seedPrices(["Gingembre"], { volume: 3000 });
    open();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Loyer" }));
    await user.type(screen.getByLabelText(/montant : loyer/i), "100000");

    const rows = within(screen.getByRole("list", { name: /répartition/i })).getAllByRole("listitem");
    expect(rows.some((r) => /Bissap/.test(r.textContent ?? "") && /25\D000/.test(r.textContent ?? ""))).toBe(true);
    expect(rows.some((r) => /Gingembre/.test(r.textContent ?? "") && /75\D000/.test(r.textContent ?? ""))).toBe(true);
  });
});

describe("dans Calculer", () => {
  async function shareCharges(user: ReturnType<typeof userEvent.setup>) {
    open();
    const view = render(<App />);
    await user.click(screen.getByRole("button", { name: "Loyer" }));
    await user.type(screen.getByLabelText(/montant : loyer/i), "220000");
    view.unmount();
  }

  it("ne propose le choix que lorsque des charges partagées existent", () => {
    open("#/calculer");
    render(<App />);
    expect(screen.queryByRole("button", { name: /utiliser mes charges partagées/i })).not.toBeInTheDocument();
  });

  it("« Mes charges partagées » remplace le champ par la part du produit (ici 100 % : 450 F)", async () => {
    const user = userEvent.setup();
    await shareCharges(user);
    open("#/calculer");
    render(<App />);
    await user.type(screen.getByLabelText(/coûts directs/i), "210");
    await user.type(screen.getByLabelText(/ventes par mois/i), "2000");

    await user.click(screen.getByRole("button", { name: /utiliser mes charges partagées/i }));

    expect(screen.queryByLabelText(/charges fixes du mois/i)).not.toBeInTheDocument();
    expect(screen.getByTestId("shared-share")).toHaveTextContent(/220\D000 F/);
    expect(screen.getByTestId("price")).toHaveTextContent("450");
  });

  it("la part baisse quand un autre produit existe : 375 F au lieu de 450 F", async () => {
    const user = userEvent.setup();
    await shareCharges(user);
    seedPrices(["Autre produit"], { volume: 2000 });
    open("#/calculer");
    render(<App />);
    await user.type(screen.getByLabelText(/coûts directs/i), "210");
    await user.type(screen.getByLabelText(/ventes par mois/i), "2000");

    await user.click(screen.getByRole("button", { name: /utiliser mes charges partagées/i }));

    expect(screen.getByTestId("shared-share")).toHaveTextContent(/110\D000 F/);
    expect(screen.getByTestId("price")).toHaveTextContent("375");
  });

  it("« Charges propres » rend la saisie libre", async () => {
    const user = userEvent.setup();
    await shareCharges(user);
    open("#/calculer");
    render(<App />);
    await user.click(screen.getByRole("button", { name: /utiliser mes charges partagées/i }));

    await user.click(screen.getByRole("button", { name: /saisir mes propres charges/i }));

    expect(screen.getByLabelText(/charges fixes du mois/i)).toBeInTheDocument();
  });
});

describe("invitation au deuxième produit (E10)", () => {
  it("n'apparaît pas avec un seul produit", () => {
    seedPrices(["A"]);
    open("#/prix");
    render(<App />);
    expect(screen.queryByRole("region", { name: /plusieurs produits/i })).not.toBeInTheDocument();
  });

  it("apparaît dès le deuxième produit et mène à Mon activité", async () => {
    const user = userEvent.setup();
    seedPrices(["A", "B"]);
    open("#/prix");
    render(<App />);

    const invite = screen.getByRole("region", { name: /plusieurs produits/i });
    await user.click(within(invite).getByRole("link", { name: /saisir mes charges/i }));

    expect(window.location.hash).toBe("#/activite");
  });

  it("« Plus tard » la ferme pour de bon", async () => {
    const user = userEvent.setup();
    seedPrices(["A", "B"]);
    open("#/prix");
    const view = render(<App />);
    await user.click(within(screen.getByRole("region", { name: /plusieurs produits/i })).getByRole("button", { name: /plus tard/i }));
    view.unmount();

    open("#/prix");
    render(<App />);

    expect(screen.queryByRole("region", { name: /plusieurs produits/i })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) as string).state.tipsSeen).toContain("activite-invite");
  });
});

describe("part réglée à la main dans Mon activité (Q-27)", () => {
  async function setup(user: ReturnType<typeof userEvent.setup>) {
    seedPrices(["Bissap"], { volume: 1000 });
    seedPrices(["Gingembre"], { volume: 3000 });
    open();
    const view = render(<App />);
    await user.click(screen.getByRole("button", { name: "Loyer" }));
    await user.type(screen.getByLabelText(/montant : loyer/i), "100000");
    return view;
  }
  const row = (name: string) =>
    within(screen.getByRole("list", { name: /répartition/i }))
      .getAllByRole("listitem")
      .find((r) => r.textContent?.includes(name)) as HTMLElement;

  it("fixer 50 % à Bissap lui donne 50 000 F et laisse le reste à Gingembre", async () => {
    const user = userEvent.setup();
    await setup(user);

    await user.type(within(row("Bissap")).getByLabelText(/part de bissap/i), "50");

    expect(row("Bissap").textContent).toMatch(/50\D000/);
    expect(row("Bissap").textContent).toMatch(/réglé à la main/);
    expect(row("Gingembre").textContent).toMatch(/50\D000/);
  });

  it("le réglage est enregistré et retrouvé au rechargement", async () => {
    const user = userEvent.setup();
    const view = await setup(user);
    await user.type(within(row("Bissap")).getByLabelText(/part de bissap/i), "40");
    view.unmount();

    open();
    render(<App />);

    expect((within(row("Bissap")).getByLabelText(/part de bissap/i) as HTMLInputElement).value).toBe("40");
    expect(Object.values(activityStore().percents)).toEqual([40]);
  });

  it("« Revenir au calcul automatique » rend la part au prorata des ventes", async () => {
    const user = userEvent.setup();
    await setup(user);
    await user.type(within(row("Bissap")).getByLabelText(/part de bissap/i), "50");

    await user.click(within(row("Bissap")).getByRole("button", { name: /revenir au calcul automatique/i }));

    expect(row("Bissap").textContent).toMatch(/25\D000/);
    expect(row("Bissap").textContent).not.toMatch(/réglé à la main/);
  });

  it("vider le champ revient aussi à l'automatique, et 250 est borné à 100 %", async () => {
    const user = userEvent.setup();
    await setup(user);
    const field = within(row("Bissap")).getByLabelText(/part de bissap/i);

    await user.type(field, "250");
    expect((within(row("Bissap")).getByLabelText(/part de bissap/i) as HTMLInputElement).value).toBe("100");
    expect(row("Bissap").textContent).toMatch(/100\D000/);

    await user.clear(within(row("Bissap")).getByLabelText(/part de bissap/i));
    expect(row("Bissap").textContent).toMatch(/25\D000/);
  });

  it("dans Calculer, la part du produit tient compte des parts fixées pour les autres (75 % pris → 55 000 F)", async () => {
    const user = userEvent.setup();
    const [other] = seedPrices(["Autre produit"], { volume: 2000 });
    localStorage.setItem(
      "pm:activity",
      JSON.stringify({ state: { charges: [{ id: "c1", label: "Loyer", amount: 220000 }], percents: { [other!]: 75 } }, version: 1 }),
    );
    open("#/calculer");
    render(<App />);
    await user.type(screen.getByLabelText(/coûts directs/i), "210");
    await user.type(screen.getByLabelText(/ventes par mois/i), "2000");

    await user.click(screen.getByRole("button", { name: /utiliser mes charges partagées/i }));

    expect(screen.getByTestId("shared-share")).toHaveTextContent(/55\D000 F/);
  });

  it("ignore une clé __proto__ dans les données enregistrées", () => {
    localStorage.setItem(
      "pm:activity",
      JSON.stringify({ state: { charges: [], percents: JSON.parse('{"__proto__": 30}') }, version: 1 }),
    );
    open();
    render(<App />);
    expect(({} as Record<string, unknown>)["percent"]).toBeUndefined();
    expect(Object.getPrototypeOf({})).toBe(Object.prototype);
  });
});
