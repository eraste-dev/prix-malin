import { describe, expect, it } from "vitest";
import { convertProjection, monthlyVolumes, projectCalcul } from "@/core/projection";
import { portfolioOf } from "@/features/activite/lib/portfolio";
import { calculSchema, newCalcul } from "@/core/model";
import { savedPriceSchema } from "@/data/stores/index";
import { bissap } from "../helpers";

/** Projection sur 12 mois (RG-21) et « qui paie mes charges ? » (RG-20). Bissap de docs/03 : 450 F, 2 000 ventes. */
describe("projection : volumes mensuels", () => {
  it("par défaut 100 % de 2 000 ventes, douze fois", () => {
    expect(monthlyVolumes(bissap())).toEqual(Array.from({ length: 12 }, () => 2000));
  });

  it("en % : 50 % de 2 000 = 1 000", () => {
    const c = bissap({ projection: { mode: "pourcent", valeurs: [50, ...Array.from({ length: 11 }, () => 100)] } });
    expect(monthlyVolumes(c)[0]).toBe(1000);
  });

  it("en unités : la valeur saisie est utilisée telle quelle", () => {
    const c = bissap({ projection: { mode: "unites", valeurs: [10, ...Array.from({ length: 11 }, () => 0)] } });
    expect(monthlyVolumes(c).slice(0, 2)).toEqual([10, 0]);
  });

  it("sans volume saisi, le mode % donne 0", () => {
    expect(monthlyVolumes(bissap({ volume: null }))[0]).toBe(0);
  });

  it("projette l'année : 3 012 000 F de résultat à 450 F", () => {
    const r = projectCalcul(bissap(), 450);
    expect(r.ok && r.data.totals.result).toBe(3012000);
  });

  it("sans volume, la projection est refusée (le moteur réclame le volume)", () => {
    expect(projectCalcul(bissap({ volume: null }), 450)).toEqual({ ok: false, reason: "INVALID_VOLUME" });
  });
});

describe("projection : changement de mode", () => {
  it("% → unités : 100 % de 2 000 devient 2 000", () => {
    expect(convertProjection(bissap(), "unites").valeurs[0]).toBe(2000);
  });

  it("unités → % : 1 000 sur 2 000 devient 50 %", () => {
    const c = bissap({ projection: { mode: "unites", valeurs: Array.from({ length: 12 }, () => 1000) } });
    expect(convertProjection(c, "pourcent")).toEqual({ mode: "pourcent", valeurs: Array.from({ length: 12 }, () => 50) });
  });

  it("sans volume, unités → % revient à 100 %", () => {
    const c = bissap({ volume: null, projection: { mode: "unites", valeurs: Array.from({ length: 12 }, () => 7) } });
    expect(convertProjection(c, "pourcent").valeurs[0]).toBe(100);
  });

  it("même mode : rien ne change", () => {
    const c = bissap();
    expect(convertProjection(c, "pourcent")).toBe(c.projection);
  });
});

describe("projection : schéma", () => {
  it("un calcul neuf a 12 mois à 100 %", () => {
    expect(newCalcul().projection).toEqual({ mode: "pourcent", valeurs: Array.from({ length: 12 }, () => 100) });
  });

  it("relit un enregistrement d'avant : 12 mois à 100 %", () => {
    const { projection: _p, ...old } = newCalcul();
    const parsed = calculSchema.safeParse(old);
    expect(parsed.success && parsed.data.projection.valeurs).toHaveLength(12);
  });

  it.each([[[1, 2, 3]], [Array.from({ length: 12 }, () => -1)]])("refuse une projection invalide", (valeurs) => {
    expect(calculSchema.safeParse({ ...newCalcul(), projection: { mode: "unites", valeurs } }).success).toBe(false);
  });
});

describe("qui paie mes charges ? (RG-20)", () => {
  const saved = (id: string, nom: string, overrides = {}) =>
    savedPriceSchema.parse({ id, nom, calcul: bissap(overrides), prixConseille: 450, coutDeRevient: 320, creeLe: "x", modifieLe: "x" });

  it("bissap seul : 251 000 F + 220 000 F de charges, il porte 100 % de la contribution", () => {
    const p = portfolioOf([saved("a", "Bissap")]);
    expect(p.rows).toHaveLength(1);
    expect(p.rows[0]).toMatchObject({ nom: "Bissap", share: 1 });
    expect(p.totalContribution).toBeCloseTo(471000, 0);
  });

  it("deux produits : classés du plus contributeur au moins, parts qui totalisent 100 %", () => {
    const p = portfolioOf([saved("a", "Petit", { volume: 1000 }), saved("b", "Grand")]);
    expect(p.rows.map((r) => r.nom)).toEqual(["Grand", "Petit"]);
    expect(p.rows.reduce((t, r) => t + r.share, 0)).toBeCloseTo(1, 9);
    expect(p.rows[0]?.share).toBeGreaterThan(p.rows[1]?.share ?? 1);
  });

  it("la marge moyenne avant charges est la contribution divisée par le chiffre d'affaires", () => {
    const p = portfolioOf([saved("a", "Bissap")]);
    expect(p.weightedMargin).toBeCloseTo(471000 / 900000, 6);
  });

  it("ignore un prix sans ventes saisies ou sans résultat", () => {
    const p = portfolioOf([saved("a", "Sans ventes", { volume: null })]);
    expect(p.rows).toEqual([]);
    expect(p.weightedMargin).toBeNull();
    expect(p.totalContribution).toBe(0);
  });
});
