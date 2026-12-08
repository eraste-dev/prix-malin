import { describe, expect, it } from "vitest";
import { analyzePrice } from "../src/analysis";
import { computePrice } from "../src/pricing";
import { discountImpact, projectYear, targetCost } from "../src/management";
import type { AnalysisInput, PriceBreakdown } from "../src/types";
import { bissap } from "./fixtures";

const { marginPct: _pct, ...rest } = bissap;
void _pct;
const base: AnalysisInput = rest;

/** Un commerce simple où les chiffres tombent rond : coût 700, aucune charge fixe, aucun frais. */
const simple: AnalysisInput = {
  directLines: [{ quantity: 1, unitPrice: 700 }],
  fixedMonthly: [1000],
  monthlyVolume: 100,
  feePct: 0,
  rounding: { enabled: false, step: 5 },
  vat: { enabled: false, base: "HT" },
};

function priced(input: AnalysisInput, price: number): PriceBreakdown {
  const r = analyzePrice(input, price);
  if (!r.ok) throw new Error(r.reason);
  return r.data;
}

describe("pertes sur une ligne de coût (RG-13)", () => {
  it("1 000 F d'achat avec 10 % de perte coûtent 1 111,11 F par unité vendue", () => {
    const r = analyzePrice({ ...simple, directLines: [{ quantity: 1, unitPrice: 1000, lossPct: 10 }] }, 2000);
    expect(r.ok && r.data.directCost).toBeCloseTo(1111.11, 2);
  });

  it("sans perte ou à 0 %, le coût est inchangé", () => {
    const a = analyzePrice({ ...simple, directLines: [{ quantity: 2, unitPrice: 500, lossPct: 0 }] }, 2000);
    expect(a.ok && a.data.directCost).toBe(1000);
  });

  it("la perte s'applique ligne par ligne", () => {
    const r = analyzePrice(
      { ...simple, directLines: [{ quantity: 1, unitPrice: 900, lossPct: 10 }, { quantity: 1, unitPrice: 100 }] },
      2000,
    );
    expect(r.ok && r.data.directCost).toBe(1100);
  });

  it("le prix conseillé en tient compte", () => {
    const a = computePrice({ ...simple, marginPct: 20, directLines: [{ quantity: 1, unitPrice: 900 }] });
    const b = computePrice({ ...simple, marginPct: 20, directLines: [{ quantity: 1, unitPrice: 900, lossPct: 10 }] });
    expect(a.ok && b.ok && b.data.priceExclVat > a.data.priceExclVat).toBe(true);
  });

  it.each([-1, 51, 100, Number.NaN])("refuse une perte hors plage (%s)", (lossPct) => {
    expect(analyzePrice({ ...simple, directLines: [{ quantity: 1, unitPrice: 100, lossPct }] }, 500)).toEqual({
      ok: false,
      reason: "INVALID_INPUT",
    });
  });
});

describe("seuil de rentabilité détaillé (RG-19)", () => {
  it("prix 1 000, coût 700, charges 1 000, volume 100 : seuil 4 unités, CA 4 000, 1,2 jour → 2 jours, sécurité 96 %", () => {
    const d = priced({ ...simple, fixedMonthly: [1000] }, 1000);
    expect(d.breakEvenUnits).toBe(4);
    expect(d.breakEvenRevenue).toBe(4000);
    expect(d.breakEvenDays).toBe(2);
    expect(d.safetyMargin).toBeCloseTo(0.96, 6);
  });

  it("sous le seuil, la marge de sécurité est négative", () => {
    const d = priced({ ...simple, fixedMonthly: [60000], monthlyVolume: 100 }, 1000);
    expect(d.breakEvenUnits).toBe(200);
    expect(d.safetyMargin).toBeCloseTo(-1, 6);
    expect(d.breakEvenDays).toBe(60);
  });

  it("aucun seuil possible : tout est nul", () => {
    const d = priced(simple, 600);
    expect(d.breakEvenUnits).toBeNull();
    expect([d.breakEvenRevenue, d.breakEvenDays, d.safetyMargin]).toEqual([null, null, null]);
  });
});

describe("effet d'une remise (RG-16)", () => {
  it("10 % de remise sur 1 000 F avec 300 F de contribution : +50 % de ventes", () => {
    const d = priced(simple, 1000);
    const r = discountImpact(simple, d, 10);
    expect(r).toEqual({
      ok: true,
      data: { kind: "MORE_SALES", discountedPrice: 900, extraVolumeRatio: 0.5, requiredVolume: 150 },
    });
  });

  it("0 % de remise : aucune vente en plus", () => {
    const r = discountImpact(simple, priced(simple, 1000), 0);
    expect(r.ok && r.data.kind === "MORE_SALES" && r.data.extraVolumeRatio).toBe(0);
  });

  it("une remise qui efface toute la contribution : perte à chaque vente", () => {
    const r = discountImpact(simple, priced(simple, 1000), 30);
    expect(r).toEqual({ ok: true, data: { kind: "LOSS_PER_SALE", discountedPrice: 700 } });
    const beyond = discountImpact(simple, priced(simple, 1000), 40);
    expect(beyond).toEqual({ ok: true, data: { kind: "LOSS_PER_SALE", discountedPrice: 600 } });
  });

  it("prix sans contribution au départ : rien à comparer", () => {
    expect(discountImpact(simple, priced(simple, 700), 5)).toEqual({ ok: true, data: { kind: "NO_CONTRIBUTION" } });
  });

  it("les frais de paiement suivent le prix remisé", () => {
    const withFees = { ...simple, feePct: 10 };
    const d = priced(withFees, 1000); // contribution 1000×0,9 − 700 = 200
    const r = discountImpact(withFees, d, 10); // 900×0,9 − 700 = 110
    expect(r.ok && r.data.kind === "MORE_SALES" && r.data.extraVolumeRatio).toBeCloseTo(200 / 110 - 1, 6);
  });

  it.each([-1, 101, Number.NaN])("refuse une remise invalide (%s)", (discount) => {
    expect(discountImpact(simple, priced(simple, 1000), discount)).toEqual({ ok: false, reason: "INVALID_INPUT" });
  });

  it("refuse une entrée de coût invalide", () => {
    expect(discountImpact({ ...simple, monthlyVolume: 0 }, priced(simple, 1000), 10)).toEqual({
      ok: false,
      reason: "INVALID_VOLUME",
    });
  });
});

describe("coût cible (RG-17)", () => {
  it("marché à 1 500 F, 25 % de marge, frais 1 %, charges 110 F par unité : coût direct maximal 1 500×0,74 − 110 = 1 000 F", () => {
    const input = { ...base, directLines: [{ quantity: 1, unitPrice: 1200 }], fixedMonthly: [220000], monthlyVolume: 2000 };
    const r = targetCost(input, 1500, 25);
    expect(r).toEqual({ ok: true, data: { kind: "TOO_EXPENSIVE", maxDirectCost: 1000, currentDirectCost: 1200, gap: 200 } });
  });

  it("coût actuel sous le maximum : marge de manœuvre positive", () => {
    const input = { ...base, directLines: [{ quantity: 1, unitPrice: 800 }], fixedMonthly: [220000], monthlyVolume: 2000 };
    const r = targetCost(input, 1500, 25);
    expect(r).toEqual({ ok: true, data: { kind: "WITHIN_TARGET", maxDirectCost: 1000, currentDirectCost: 800, gap: -200 } });
  });

  it("prix de marché trop bas pour couvrir les charges à cette marge : inatteignable", () => {
    const r = targetCost({ ...base, fixedMonthly: [220000], monthlyVolume: 2000 }, 100, 25);
    expect(r).toEqual({ ok: true, data: { kind: "UNREACHABLE", currentDirectCost: 210 } });
  });

  it("en mode TTC, le prix de marché est ramené en HT avant calcul", () => {
    const input: AnalysisInput = {
      ...simple,
      fixedMonthly: [0],
      vat: { enabled: true, base: "TTC", ratePct: 18 },
    };
    const r = targetCost(input, 1180, 20); // HT 1000 → 1000×0,8 = 800
    expect(r.ok && r.data.kind !== "UNREACHABLE" && r.data.maxDirectCost).toBe(800);
  });

  it.each([
    [-5, 25],
    [Number.NaN, 25],
    [1500, -1],
    [1500, 101],
  ])("refuse un prix %s ou une marge %s invalides", (price, margin) => {
    expect(targetCost(base, price, margin)).toEqual({ ok: false, reason: "INVALID_INPUT" });
  });

  it("refuse une marge au-dessus du plafond de 70 % (RG-02)", () => {
    expect(targetCost({ ...base, feePct: 20 }, 1500, 75)).toEqual({ ok: false, reason: "MARGIN_FEES_TOO_HIGH" });
  });

  it("refuse une entrée de coût invalide", () => {
    expect(targetCost({ ...base, monthlyVolume: 0 }, 1500, 25)).toEqual({ ok: false, reason: "INVALID_VOLUME" });
  });
});

describe("projection sur 12 mois (RG-21)", () => {
  const months = (volume: number) => Array.from({ length: 12 }, () => volume);

  it("bissap à 450 F, 2 000 ventes par mois : 251 000 F par mois, 3 012 000 F sur l'année", () => {
    const r = projectYear(base, 450, months(2000));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.data.months).toHaveLength(12);
    expect(r.data.months[0]).toEqual({ volume: 2000, revenue: 900000, costs: 649000, result: 251000 });
    expect(r.data.totals).toEqual({ volume: 24000, revenue: 10800000, costs: 7788000, result: 3012000 });
    expect(r.data.firstProfitableMonth).toBe(1);
  });

  it("un mois sans vente perd les charges fixes (−220 000 F)", () => {
    const r = projectYear(base, 450, [0, ...months(2000).slice(1)]);
    expect(r.ok && r.data.months[0]).toEqual({ volume: 0, revenue: 0, costs: 220000, result: -220000 });
  });

  it("repère le premier mois bénéficiaire (seuil de 935 ventes)", () => {
    const volumes = [500, 900, 935, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500, 1500];
    const r = projectYear(base, 450, volumes);
    expect(r.ok && r.data.firstProfitableMonth).toBe(3);
    expect(r.ok && r.data.months[2]?.result).toBeCloseTo(192.5, 6);
  });

  it("aucun mois bénéficiaire : pas de premier mois", () => {
    const r = projectYear(base, 450, months(100));
    expect(r.ok && r.data.firstProfitableMonth).toBeNull();
    expect(r.ok && r.data.totals.result).toBeLessThan(0);
  });

  it("en mode TTC, le prix donné est ramené en HT", () => {
    const ttc: AnalysisInput = { ...simple, fixedMonthly: [0], vat: { enabled: true, base: "TTC", ratePct: 18 } };
    const r = projectYear(ttc, 1180, months(10)); // HT 1 000, coût 700 → 300 × 10
    expect(r.ok && r.data.months[0]).toEqual({ volume: 10, revenue: 10000, costs: 7000, result: 3000 });
  });

  it.each([
    ["moins de 12 mois", [1, 2, 3]],
    ["un volume négatif", [-1, ...months(10).slice(1), 5]],
    ["un volume décimal", [1.5, ...months(10).slice(1), 5]],
    ["un volume démesuré", [2e9, ...months(10).slice(1), 5]],
  ])("refuse %s", (_name, volumes) => {
    expect(projectYear(base, 450, volumes as number[])).toEqual({ ok: false, reason: "INVALID_INPUT" });
  });

  it("refuse un prix invalide ou un coût invalide", () => {
    expect(projectYear(base, -1, months(10))).toEqual({ ok: false, reason: "INVALID_INPUT" });
    expect(projectYear({ ...base, monthlyVolume: 0 }, 450, months(10))).toEqual({ ok: false, reason: "INVALID_VOLUME" });
  });
});
