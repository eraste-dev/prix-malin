import { describe, expect, it } from "vitest";
import { analyzeVariance } from "../src/variance";

const planned = { volume: 100, priceExclVat: 500, unitCost: 300, fixedCosts: 10000, feePct: 0 };

describe("RG-22 écart entre prévu et réel", () => {
  it("décompose l'écart en volume, prix, coût et charges (vecteur V-22)", () => {
    const actual = { volume: 70, priceExclVat: 450, unitCost: 330, fixedCosts: 11000 };
    const r = analyzeVariance(planned, actual);
    expect(r).toEqual({
      ok: true,
      data: { plannedResult: 10000, actualResult: -2600, gap: -12600, volumeEffect: -6000, priceEffect: -3500, costEffect: -2100, fixedEffect: -1000 },
    });
  });

  it("tient compte des frais de paiement sur le prix", () => {
    const r = analyzeVariance({ ...planned, feePct: 10 }, { volume: 100, priceExclVat: 600, unitCost: 300, fixedCosts: 10000 });
    expect(r.ok && r.data.priceEffect).toBe(9000);
    expect(r.ok && r.data.gap).toBe(9000);
  });

  it("donne un écart nul quand le réel égale le prévu", () => {
    const r = analyzeVariance(planned, { volume: 100, priceExclVat: 500, unitCost: 300, fixedCosts: 10000 });
    expect(r.ok && r.data.gap).toBe(0);
  });

  it("refuse des données invalides", () => {
    const actual = { volume: 1, priceExclVat: 1, unitCost: 1, fixedCosts: 1 };
    expect(analyzeVariance({ ...planned, volume: -1 }, actual).ok).toBe(false);
    expect(analyzeVariance({ ...planned, feePct: 99 }, actual).ok).toBe(false);
    expect(analyzeVariance(planned, { ...actual, fixedCosts: Number.NaN }).ok).toBe(false);
  });
});
