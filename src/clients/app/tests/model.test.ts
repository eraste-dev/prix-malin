import { describe, expect, it } from "vitest";
import {
  SCHEMA_VERSION,
  calculSchema,
  chargesTotalOf,
  directTotalOf,
  feesPerSaleOf,
  materialCostOf,
  materialsTotalOf,
  isCalculModified,
  newCalcul,
  toAnalysisInput,
  toPricingInput,
} from "../src/lib/model";

/** Modèle du calcul (docs/15, « Modèle de données manipulé ») : valeurs par type, validation, entrées du moteur. */
const NOW = "2026-11-18T10:00:00.000Z";
const fresh = (type: Parameters<typeof newCalcul>[0] = "making") => newCalcul(type, { now: NOW, id: "c1" });

describe("newCalcul : défauts par type d'activité (docs/15)", () => {
  it.each([
    ["resale", 20, 1, 500, "pièce"],
    ["making", 25, 1, 25, "unité"],
    ["service", 30, 0, 500, "prestation"],
  ] as const)("%s : marge %i %%, frais %i %%, arrondi %i F, unité « %s »", (type, marge, frais, pas, unite) => {
    const c = fresh(type);
    expect(c.marge).toBe(marge);
    expect(c.frais).toBe(frais);
    expect(c.arrondi).toEqual({ actif: true, pas });
    expect(c.unite).toBe(unite);
  });

  it("démarre vierge : aucun montant, TVA désactivée en HT, mode « prix conseillé »", () => {
    const c = fresh();
    expect(c.coutDirect).toEqual({ mode: "total", total: null, lignes: [], pertePct: 0 });
    expect(c.chargesFixes).toEqual({ mode: "total", total: null, lignes: [], source: "propre" });
    expect(c.volume).toBeNull();
    expect(c.tva).toEqual({ actif: false, base: "HT", taux: 18 });
    expect(c.modeResultat).toBe("conseille");
    expect(c.concurrent).toBeNull();
    expect(c.prixActuel).toBeNull();
    expect(c.schema).toBe(SCHEMA_VERSION);
    expect(c.creeLe).toBe(NOW);
    expect(c.modifieLe).toBe(NOW);
  });

  it("génère un identifiant quand on n'en donne pas, différent à chaque appel", () => {
    expect(newCalcul("making").id).not.toBe(newCalcul("making").id);
  });
});

describe("calculSchema (NFR-09 : tout est validé à la lecture)", () => {
  it("accepte un calcul neuf", () => {
    expect(calculSchema.safeParse(fresh()).success).toBe(true);
  });

  it.each([
    ["marge hors plage (80 %)", { marge: 80 }],
    ["frais hors plage (25 %)", { frais: 25 }],
    ["volume décimal", { volume: 1.5 }],
    ["volume nul", { volume: 0 }],
    ["type inconnu", { type: "magie" }],
    ["schéma d'une autre version", { schema: 99 }],
    ["TVA de base inconnue", { tva: { actif: true, base: "XX", taux: 18 } }],
    ["TVA au-delà de 30 %", { tva: { actif: true, base: "HT", taux: 31 } }],
    ["TVA négative", { tva: { actif: true, base: "HT", taux: -1 } }],
    ["mode de marge inconnu", { margeMode: "autre" }],
    ["montant de marge négatif", { margeMontant: -5 }],
  ])("refuse : %s", (_name, patch) => {
    expect(calculSchema.safeParse({ ...fresh(), ...patch }).success).toBe(false);
  });

  it("refuse un montant négatif dans une ligne de coût", () => {
    const bad = { ...fresh(), coutDirect: { pertePct: 0, mode: "detail", total: null, lignes: [{ id: "a", label: "x", quantity: 1, unitPrice: -5 }] } };
    expect(calculSchema.safeParse(bad).success).toBe(false);
  });
});

describe("totaux et entrées du moteur", () => {
  const detailed = {
    ...fresh(),
    coutDirect: {
      pertePct: 0,
      mode: "detail" as const,
      total: null,
      lignes: [
        { id: "a", label: "Bissap", quantity: 0.5, unitPrice: 200 },
        { id: "b", label: "Sucre", quantity: 2, unitPrice: 55 },
      ],
    },
    chargesFixes: {
      mode: "detail" as const,
      total: null,
      source: "propre" as const,
      lignes: [
        { id: "c", label: "Loyer", amount: 100000 },
        { id: "d", label: "Ma rémunération", amount: 120000 },
      ],
    },
    volume: 2000,
  };

  it("somme les lignes de coût direct (quantité × prix) en mode détail", () => {
    expect(directTotalOf(detailed)).toBe(210);
  });

  it("somme les charges en mode détail", () => {
    expect(chargesTotalOf(detailed)).toBe(220000);
  });

  it("renvoie null tant que rien n'est saisi (total vide, ou détail sans ligne)", () => {
    expect(directTotalOf(fresh())).toBeNull();
    expect(chargesTotalOf(fresh())).toBeNull();
    expect(directTotalOf({ ...fresh(), coutDirect: { pertePct: 0, mode: "detail", total: null, lignes: [] } })).toBeNull();
  });

  it("mode total : une seule ligne de quantité 1 pour le coût, un seul montant pour les charges", () => {
    const c = { ...fresh(), coutDirect: { pertePct: 0, mode: "total" as const, total: 210, lignes: [] }, chargesFixes: { mode: "total" as const, total: 220000, lignes: [], source: "propre" as const }, volume: 2000 };
    const input = toPricingInput(c);
    expect(input.directLines).toEqual([{ quantity: 1, unitPrice: 210 }]);
    expect(input.fixedMonthly).toEqual([220000]);
    expect(input.monthlyVolume).toBe(2000);
  });

  it("mode détail : une ligne du moteur par ligne saisie", () => {
    const input = toPricingInput(detailed);
    expect(input.directLines).toEqual([
      { quantity: 0.5, unitPrice: 200 },
      { quantity: 2, unitPrice: 55 },
    ]);
    expect(input.fixedMonthly).toEqual([100000, 120000]);
  });

  it("transmet marge, frais, arrondi et TVA, et traite un volume absent comme 0", () => {
    const c = { ...fresh("service"), tva: { actif: true, base: "TTC" as const, taux: 18 } };
    const input = toPricingInput(c);
    expect(input).toMatchObject({
      marginPct: 30,
      feePct: 0,
      monthlyVolume: 0,
      rounding: { enabled: true, step: 500 },
      vat: { enabled: true, base: "TTC" },
    });
  });

  it("arrondi désactivé : le moteur le reçoit désactivé", () => {
    const c = { ...fresh(), arrondi: { actif: false, pas: 25 } };
    expect(toPricingInput(c).rounding.enabled).toBe(false);
  });

  it("l'analyse d'un prix imposé n'a pas de marge", () => {
    expect("marginPct" in toAnalysisInput(fresh())).toBe(false);
  });
});

describe("isCalculModified (EXG-03)", () => {
  it("est faux pour un calcul neuf, quel que soit le type", () => {
    expect(isCalculModified(fresh("resale"))).toBe(false);
  });

  it("devient vrai dès que la marge, les frais, l'arrondi ou la TVA s'écartent des défauts", () => {
    const base = fresh();
    expect(isCalculModified({ ...base, marge: 10 })).toBe(true);
    expect(isCalculModified({ ...base, frais: 0 })).toBe(true);
    expect(isCalculModified({ ...base, arrondi: { actif: false, pas: 25 } })).toBe(true);
    expect(isCalculModified({ ...base, arrondi: { actif: true, pas: 100 } })).toBe(true);
    expect(isCalculModified({ ...base, tva: { actif: true, base: "HT", taux: 18 } })).toBe(true);
  });

  it("ne tient pas compte des montants saisis (ils ne sont jamais détruits)", () => {
    expect(isCalculModified({ ...fresh(), volume: 2000, coutDirect: { pertePct: 0, mode: "total", total: 210, lignes: [] } })).toBe(false);
  });
});

describe("lot A : TVA modifiable (RG-06) et marge en montant (RG-25)", () => {
  it("relit un enregistrement d'avant le lot A : 18 % de TVA, marge en pourcentage (aucune perte)", () => {
    const { margeMode: _m, margeMontant: _a, ...withoutMargin } = fresh();
    const old = { ...withoutMargin, tva: { actif: true, base: "TTC" } };
    const parsed = calculSchema.safeParse(old);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.tva).toEqual({ actif: true, base: "TTC", taux: 18 });
    expect(parsed.data.margeMode).toBe("pourcent");
    expect(parsed.data.margeMontant).toBeNull();
  });

  it("un calcul neuf : TVA 18 %, marge en pourcentage", () => {
    const c = fresh();
    expect(c.tva.taux).toBe(18);
    expect([c.margeMode, c.margeMontant]).toEqual(["pourcent", null]);
  });

  it("transmet le taux de TVA saisi au moteur", () => {
    const c = { ...fresh("service"), tva: { actif: true, base: "HT" as const, taux: 10 } };
    expect(toPricingInput(c).vat).toEqual({ enabled: true, base: "HT", ratePct: 10 });
  });

  it("mode montant : le moteur reçoit le montant, pas le pourcentage ; sans montant saisi, 0 F", () => {
    const withAmount = { ...fresh("service"), margeMode: "montant" as const, margeMontant: 500 };
    const input = toPricingInput(withAmount);
    expect(input).toMatchObject({ marginAmount: 500 });
    expect("marginPct" in input && input.marginPct !== undefined).toBe(false);
    expect(toPricingInput({ ...withAmount, margeMontant: null })).toMatchObject({ marginAmount: 0 });
  });

  it("changer de mode de marge compte comme un réglage modifié (EXG-03)", () => {
    const c = fresh("service");
    expect(isCalculModified(c)).toBe(false);
    expect(isCalculModified({ ...c, margeMode: "montant" })).toBe(true);
  });
});

describe("lot G1 : pertes sur le coût direct (RG-13)", () => {
  it("relit un enregistrement d'avant : aucune perte", () => {
    const { pertePct: _p, ...oldCost } = fresh().coutDirect;
    const parsed = calculSchema.safeParse({ ...fresh(), coutDirect: oldCost });
    expect(parsed.success && parsed.data.coutDirect.pertePct).toBe(0);
  });

  it.each([-1, 51])("refuse une perte hors plage (%s)", (pertePct) => {
    expect(calculSchema.safeParse({ ...fresh(), coutDirect: { ...fresh().coutDirect, pertePct } }).success).toBe(false);
  });

  it("la perte est transmise au moteur sur chaque ligne, en mode total comme en détail", () => {
    const total = { ...fresh("making"), coutDirect: { mode: "total" as const, total: 1000, lignes: [], pertePct: 10 } };
    expect(toAnalysisInput(total).directLines).toEqual([{ quantity: 1, unitPrice: 1000, lossPct: 10 }]);
    const detail = {
      ...fresh("making"),
      coutDirect: { mode: "detail" as const, total: null, pertePct: 5, lignes: [{ id: "a", label: "x", quantity: 2, unitPrice: 50 }] },
    };
    expect(toAnalysisInput(detail).directLines).toEqual([{ quantity: 2, unitPrice: 50, lossPct: 5 }]);
  });

  it("sans perte, aucune clé lossPct (entrée du moteur inchangée)", () => {
    const c = { ...fresh("making"), coutDirect: { mode: "total" as const, total: 1000, lignes: [], pertePct: 0 } };
    expect(toAnalysisInput(c).directLines).toEqual([{ quantity: 1, unitPrice: 1000 }]);
  });
});

describe("lot B : frais variables par vente (RG-26)", () => {
  const withFees = (fraisVariables: unknown) => ({ ...fresh("making"), volume: 2000, coutDirect: { mode: "total" as const, total: 210, lignes: [], pertePct: 0 }, fraisVariables });

  it("relit un enregistrement d'avant : aucun frais variable", () => {
    const { fraisVariables: _f, ...old } = fresh();
    const parsed = calculSchema.safeParse(old);
    expect(parsed.success && parsed.data.fraisVariables).toEqual([]);
  });

  it("refuse un montant négatif, une périodicité inconnue ou plus de 20 frais", () => {
    const fee = { id: "a", label: "Transport", montant: 30, par: "vente" };
    expect(calculSchema.safeParse(withFees([{ ...fee, montant: -1 }])).success).toBe(false);
    expect(calculSchema.safeParse(withFees([{ ...fee, par: "an" }])).success).toBe(false);
    expect(calculSchema.safeParse(withFees(Array.from({ length: 21 }, (_, i) => ({ ...fee, id: String(i) })))).success).toBe(false);
  });

  it("un frais par vente s'ajoute au coût direct ; un frais par mois est réparti sur le volume (40 000 ÷ 2 000 = 20 F)", () => {
    const c = withFees([
      { id: "a", label: "Transport", montant: 30, par: "vente" },
      { id: "b", label: "Gaz", montant: 40000, par: "mois" },
    ]) as Parameters<typeof toAnalysisInput>[0];
    expect(toAnalysisInput(c).directLines).toEqual([
      { quantity: 1, unitPrice: 210 },
      { quantity: 1, unitPrice: 30 },
      { quantity: 1, unitPrice: 20 },
    ]);
  });

  it("les pertes ne s'appliquent pas aux frais variables (le transport ne se perd pas)", () => {
    const c = { ...withFees([{ id: "a", label: "Transport", montant: 30, par: "vente" }]), coutDirect: { mode: "total" as const, total: 210, lignes: [], pertePct: 10 } } as Parameters<typeof toAnalysisInput>[0];
    expect(toAnalysisInput(c).directLines).toEqual([
      { quantity: 1, unitPrice: 210, lossPct: 10 },
      { quantity: 1, unitPrice: 30 },
    ]);
  });

  it("un frais par mois sans volume saisi est ignoré (le moteur réclame le volume)", () => {
    const c = { ...withFees([{ id: "b", label: "Gaz", montant: 40000, par: "mois" }]), volume: null } as Parameters<typeof toAnalysisInput>[0];
    expect(toAnalysisInput(c).directLines).toEqual([{ quantity: 1, unitPrice: 210 }]);
  });

  it("totalise les frais par vente", () => {
    const c = withFees([
      { id: "a", label: "Transport", montant: 30, par: "vente" },
      { id: "b", label: "Gaz", montant: 40000, par: "mois" },
    ]) as Parameters<typeof feesPerSaleOf>[0];
    expect(feesPerSaleOf(c)).toBe(50);
    expect(feesPerSaleOf({ ...c, fraisVariables: [] })).toBe(0);
  });
});

describe("lot C : matières premières (RG-28)", () => {
  const sugar = { id: "m1", label: "Sucre", prix: 25000, unite: "sac", rendement: 400 };
  const withMaterials = (matieres: unknown, total: number | null = null) =>
    ({ ...fresh("making"), volume: 2000, coutDirect: { mode: "total" as const, total, lignes: [], pertePct: 0 }, matieres }) as Parameters<typeof toAnalysisInput>[0];

  it("relit un enregistrement d'avant : aucune matière", () => {
    const { matieres: _m, ...old } = fresh();
    const parsed = calculSchema.safeParse(old);
    expect(parsed.success && parsed.data.matieres).toEqual([]);
  });

  it("refuse un prix négatif, un rendement négatif ou plus de 30 matières", () => {
    expect(calculSchema.safeParse(withMaterials([{ ...sugar, prix: -1 }])).success).toBe(false);
    expect(calculSchema.safeParse(withMaterials([{ ...sugar, rendement: -2 }])).success).toBe(false);
    expect(calculSchema.safeParse(withMaterials(Array.from({ length: 31 }, (_, i) => ({ ...sugar, id: String(i) })))).success).toBe(false);
  });

  it("le coût par unité produite est le prix d'achat divisé par le rendement : 25 000 ÷ 400 = 62,5 F", () => {
    expect(materialCostOf(sugar)).toBe(62.5);
  });

  it("un rendement nul n'est pas encore compté (pas de division par zéro)", () => {
    expect(materialCostOf({ ...sugar, rendement: 0 })).toBe(0);
  });

  it("totalise les matières", () => {
    const c = withMaterials([sugar, { id: "m2", label: "Bouteille", prix: 5000, unite: "carton", rendement: 100 }]);
    expect(materialsTotalOf(c)).toBe(112.5);
    expect(materialsTotalOf(withMaterials([]))).toBe(0);
  });

  it("s'ajoute au coût direct saisi ; sans coût saisi, les matières suffisent", () => {
    expect(directTotalOf(withMaterials([sugar], 210))).toBe(272.5);
    expect(directTotalOf(withMaterials([sugar]))).toBe(62.5);
    expect(directTotalOf(withMaterials([]))).toBeNull();
  });

  it("transmet une ligne par matière au moteur, et la perte s'y applique (une matière se perd)", () => {
    const c = { ...withMaterials([sugar], 210), coutDirect: { mode: "total" as const, total: 210, lignes: [], pertePct: 10 } } as Parameters<typeof toAnalysisInput>[0];
    expect(toAnalysisInput(c).directLines).toEqual([
      { quantity: 1, unitPrice: 210, lossPct: 10 },
      { quantity: 1, unitPrice: 62.5, lossPct: 10 },
    ]);
  });
});
