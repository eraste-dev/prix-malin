import { describe, expect, it } from "vitest";
import { sheetsFromLegacy, type Sheet } from "@/core/sheet";
import { analyzeSheet } from "@/shared/costs/sheet";
import { bissap } from "../helpers";

const rent = [{ id: "loyer", label: "Loyer", amount: 220000 }];
const sheet = (patch: Partial<Sheet> = {}): Sheet => ({
  id: "f1",
  nom: "Étal",
  charges: rent,
  percents: {},
  produits: [bissap()],
  ...patch,
});

describe("analyse d'une feuille (RG-29)", () => {
  it("le bissap seul : 900 000 F de ventes, 251 000 F de résultat", () => {
    const analysis = analyzeSheet(sheet());

    expect(analysis.revenue).toBe(900000);
    expect(analysis.contribution).toBe(471000);
    expect(analysis.profit).toBe(251000);
  });

  it("compte à part un produit sans ventes", () => {
    const analysis = analyzeSheet(sheet({ produits: [bissap(), bissap({ id: "p2", volume: null })] }));

    expect(analysis.rows).toHaveLength(1);
    expect(analysis.incomplete).toBe(1);
  });
});

describe("reprise des données (ADR-0019)", () => {
  const price = (id: string, calcul = bissap({ id: `calcul-${id}` })) => ({ id, nom: `Produit ${id}`, calcul });

  it("chaque produit à charges propres devient sa feuille, avec le même total", () => {
    const sheets = sheetsFromLegacy({ prices: [price("a"), price("b")], drafts: [], charges: [], percents: {} });

    expect(sheets.map((item) => item.nom)).toEqual(["Produit a", "Produit b"]);
    expect(sheets[0]?.charges[0]?.amount).toBe(220000);
  });

  it("les produits qui partageaient les charges restent ensemble, avec leur part réglée", () => {
    const shared = bissap({ id: "c1", chargesFixes: { mode: "total", total: null, lignes: [], source: "activite" } });
    const sheets = sheetsFromLegacy({ prices: [price("a", shared)], drafts: [], charges: rent, percents: { a: 60 } });

    expect(sheets).toHaveLength(1);
    expect(sheets[0]?.percents).toEqual({ a: 60 });
    expect(sheets[0]?.charges).toEqual(rent);
  });

  it("un brouillon rattaché à un prix le remplace, sans doublon", () => {
    const sheets = sheetsFromLegacy({
      prices: [price("a")],
      drafts: [{ calcul: bissap({ volume: 3000 }), linkedPriceId: "a" }],
      charges: [],
      percents: {},
    });

    expect(sheets).toHaveLength(1);
    expect(sheets[0]?.produits[0]?.volume).toBe(3000);
  });
});
