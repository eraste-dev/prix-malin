import {
  buildBreakdown,
  buildContext,
  gross,
  isAmount,
  isPct,
  MAX_MARGIN_PCT,
  MIN_DENOMINATOR,
  ONE,
  pct,
} from "./context";
import { add, ceil, ceilToMultiple, compare, div, fromNumber, mul, ratio, sub, type Ratio } from "./ratio";
import type { Context } from "./context";
import type { PricingError, PricingInput, PricingResult, RoundingOptions } from "./types";

/** Arrondi toujours vers le haut : au pas choisi, sinon au franc (RG-03). */
function roundUp(value: Ratio, rounding: RoundingOptions): Ratio {
  return rounding.enabled
    ? ceilToMultiple(value, BigInt(rounding.step))
    : ratio(ceil(value));
}

/** Marge fournie de façon cohérente : un pourcentage valide, ou un montant valide, jamais les deux (RG-25). */
function hasValidMargin(input: PricingInput): boolean {
  if (input.marginAmount !== undefined) return input.marginPct === undefined && isAmount(input.marginAmount);
  return input.marginPct !== undefined && isPct(input.marginPct);
}

/** Prix HT brut avant arrondi : marge en % du prix (RG-03) ou montant ajouté au coût de revient (RG-25). */
function rawPriceOf(input: PricingInput, ctx: Context): Ratio | PricingError {
  if (input.marginAmount !== undefined) {
    return div(add(ctx.fullCost, fromNumber(input.marginAmount)), sub(ONE, ctx.feeRate));
  }
  const denominator = sub(sub(ONE, pct(input.marginPct)), ctx.feeRate);
  if (input.marginPct > MAX_MARGIN_PCT || compare(denominator, MIN_DENOMINATOR) <= 0) {
    return "MARGIN_FEES_TOO_HIGH";
  }
  return div(ctx.fullCost, denominator);
}

/**
 * Prix conseillé (RG-01 à RG-07, RG-25).
 * Fonction pure : mêmes entrées, mêmes sorties, sur toutes les plateformes.
 */
export function computePrice(input: PricingInput): PricingResult {
  if (!hasValidMargin(input)) return { ok: false, reason: "INVALID_INPUT" };

  const built = buildContext(input);
  if (!built.ok) return built;
  const { ctx } = built;

  const rawPrice = rawPriceOf(input, ctx);
  if (typeof rawPrice === "string") return { ok: false, reason: rawPrice };
  const priceExclVat = ctx.isTtcBase
    ? div(roundUp(mul(rawPrice, gross(ctx)), input.rounding), gross(ctx))
    : roundUp(rawPrice, input.rounding);

  return { ok: true, data: buildBreakdown(ctx, priceExclVat, rawPrice) };
}
