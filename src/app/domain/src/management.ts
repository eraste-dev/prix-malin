import { buildContext, gross, isAmount, isPct, MAX_MARGIN_PCT, ONE, pct } from "./context";
import { add, ceil, compare, div, fromNumber, mul, ratio, sub, toNumber, type Ratio } from "./ratio";
import type { AnalysisInput, DiscountResult, PriceBreakdown, ProjectedMonth, ProjectionResult, TargetCostResult } from "./types";

const ZERO = ratio(0n);
const MONTHS = 12;
const MAX_MONTHLY_VOLUME = 1_000_000_000;

/**
 * Effet d'une remise sur le prix HT (RG-16). Les frais de paiement suivent le prix remisé.
 * Dit combien de ventes en plus il faut pour gagner autant qu'avant, ou que la remise fait perdre à chaque vente.
 */
export function discountImpact(input: AnalysisInput, data: PriceBreakdown, discountPct: number): DiscountResult {
  if (!isPct(discountPct)) return { ok: false, reason: "INVALID_INPUT" };
  const built = buildContext(input);
  if (!built.ok) return built;
  const { ctx } = built;

  const price = fromNumber(data.priceExclVat);
  const keep = sub(ONE, ctx.feeRate);
  const contribution = sub(mul(price, keep), ctx.directCost);
  if (compare(contribution, ZERO) <= 0) return { ok: true, data: { kind: "NO_CONTRIBUTION" } };

  const discounted = mul(price, sub(ONE, pct(discountPct)));
  const discountedPrice = toNumber(discounted);
  const afterDiscount = sub(mul(discounted, keep), ctx.directCost);
  if (compare(afterDiscount, ZERO) <= 0) return { ok: true, data: { kind: "LOSS_PER_SALE", discountedPrice } };

  const factor = div(contribution, afterDiscount);
  return {
    ok: true,
    data: {
      kind: "MORE_SALES",
      discountedPrice,
      extraVolumeRatio: toNumber(sub(factor, ONE)),
      requiredVolume: Number(ceil(mul(ratio(ctx.volume), factor))),
    },
  };
}

/**
 * Coût direct maximal pour tenir une marge face à un prix de marché (RG-17) :
 * `D_max = prix HT × (1 − marge − frais) − charges fixes par unité`.
 * `marketPrice` est exprimé dans la base du commutateur HT/TTC (RG-10).
 */
export function targetCost(input: AnalysisInput, marketPrice: number, marginPct: number): TargetCostResult {
  if (!isAmount(marketPrice) || !isPct(marginPct)) return { ok: false, reason: "INVALID_INPUT" };
  const built = buildContext(input);
  if (!built.ok) return built;
  const { ctx } = built;
  if (marginPct > MAX_MARGIN_PCT) return { ok: false, reason: "MARGIN_FEES_TOO_HIGH" };

  const market = fromNumber(marketPrice);
  const priceExclVat = ctx.isTtcBase ? div(market, gross(ctx)) : market;
  const maxDirectCost = sub(mul(priceExclVat, sub(sub(ONE, pct(marginPct)), ctx.feeRate)), ctx.fixedPerUnit);
  const currentDirectCost = toNumber(ctx.directCost);
  if (compare(maxDirectCost, ZERO) < 0) return { ok: true, data: { kind: "UNREACHABLE", currentDirectCost } };

  const gap = toNumber(sub(ctx.directCost, maxDirectCost));
  return {
    ok: true,
    data: {
      kind: compare(ctx.directCost, maxDirectCost) > 0 ? "TOO_EXPENSIVE" : "WITHIN_TARGET",
      maxDirectCost: toNumber(maxDirectCost),
      currentDirectCost,
      gap,
    },
  };
}

/**
 * Projection sur 12 mois (RG-21) au prix donné (base HT/TTC du commutateur) : pour chaque mois,
 * `résultat = ventes × contribution − charges fixes` ; sans vente, on perd les charges fixes.
 */
export function projectYear(input: AnalysisInput, price: number, volumes: readonly number[]): ProjectionResult {
  const valid =
    isAmount(price) &&
    volumes.length === MONTHS &&
    volumes.every((volume) => Number.isInteger(volume) && volume >= 0 && volume <= MAX_MONTHLY_VOLUME);
  if (!valid) return { ok: false, reason: "INVALID_INPUT" };
  const built = buildContext(input);
  if (!built.ok) return built;
  const { ctx } = built;

  const own = fromNumber(price);
  const priceExclVat = ctx.isTtcBase ? div(own, gross(ctx)) : own;
  const contribution = sub(mul(priceExclVat, sub(ONE, ctx.feeRate)), ctx.directCost);

  const month = (volume: number): ProjectedMonth => {
    const sales = ratio(BigInt(volume));
    const revenue = mul(sales, priceExclVat);
    const result = sub(mul(sales, contribution), ctx.fixedTotal);
    return { volume, revenue: toNumber(revenue), costs: toNumber(sub(revenue, result)), result: toNumber(result) };
  };
  const months = volumes.map(month);
  const sum = (pick: (m: ProjectedMonth) => number): Ratio => months.reduce((t, m) => add(t, fromNumber(pick(m))), ZERO);
  const totals: ProjectedMonth = {
    volume: months.reduce((t, m) => t + m.volume, 0),
    revenue: toNumber(sum((m) => m.revenue)),
    costs: toNumber(sum((m) => m.costs)),
    result: toNumber(sum((m) => m.result)),
  };
  const firstIndex = months.findIndex((m) => m.result > 0);
  return { ok: true, data: { months, totals, firstProfitableMonth: firstIndex === -1 ? null : firstIndex + 1 } };
}
