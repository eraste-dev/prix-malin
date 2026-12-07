import { isAmount, MAX_FEE_PCT, ONE, pct } from "./context";
import { fromNumber, mul, sub, toNumber } from "./ratio";
import type { VarianceActual, VariancePlan, VarianceResult } from "./types";

const valid = (x: number): boolean => isAmount(x);

/**
 * Écart entre le prévu et le réel d'un mois (RG-22). Résultat = ventes × (prix × (1 − frais) − coût) − charges fixes.
 * L'écart se range en quatre causes qui s'additionnent exactement : volume (au prévu), prix, coût, charges fixes.
 */
export function analyzeVariance(plan: VariancePlan, actual: VarianceActual): VarianceResult {
  const fields = [plan.volume, plan.priceExclVat, plan.unitCost, plan.fixedCosts, actual.volume, actual.priceExclVat, actual.unitCost, actual.fixedCosts];
  if (!fields.every(valid) || !Number.isFinite(plan.feePct) || plan.feePct < 0 || plan.feePct > MAX_FEE_PCT) {
    return { ok: false, reason: "INVALID_INPUT" };
  }
  const keep = sub(ONE, pct(plan.feePct));
  const [q0, p0, c0, f0] = [fromNumber(plan.volume), fromNumber(plan.priceExclVat), fromNumber(plan.unitCost), fromNumber(plan.fixedCosts)] as const;
  const [q1, p1, c1, f1] = [fromNumber(actual.volume), fromNumber(actual.priceExclVat), fromNumber(actual.unitCost), fromNumber(actual.fixedCosts)] as const;
  const unit = (p: typeof p0, c: typeof c0) => sub(mul(p, keep), c);

  const plannedResult = sub(mul(q0, unit(p0, c0)), f0);
  const actualResult = sub(mul(q1, unit(p1, c1)), f1);
  const volumeEffect = mul(sub(q1, q0), unit(p0, c0));
  const priceEffect = mul(mul(q1, sub(p1, p0)), keep);
  const costEffect = mul(q1, sub(c0, c1));
  const fixedEffect = sub(f0, f1);
  return {
    ok: true,
    data: {
      plannedResult: toNumber(plannedResult),
      actualResult: toNumber(actualResult),
      gap: toNumber(sub(actualResult, plannedResult)),
      volumeEffect: toNumber(volumeEffect),
      priceEffect: toNumber(priceEffect),
      costEffect: toNumber(costEffect),
      fixedEffect: toNumber(fixedEffect),
    },
  };
}
