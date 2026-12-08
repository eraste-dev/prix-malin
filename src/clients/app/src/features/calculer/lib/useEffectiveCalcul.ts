import { useMemo } from "react";
import { computeOutcome, type Outcome } from "@/core/outcome";
import { useActivityCharges, useCalc, usePrices } from "@/data/storeContext";
import { sharedTotalOf } from "@/data/stores/index";
import { pinnedPercent, withSharedCharges, type ShareProduct } from "@/shared/costs/shared";

/**
 * Le calcul tel que le moteur le reçoit (avec la part de charges partagées, E10) et ses deux issues :
 * celle du mode affiché, et celle du prix conseillé, qui sert à débloquer les étapes quel que soit le mode.
 */
export function useEffectiveCalcul() {
  const calcul = useCalc((state) => state.calcul);
  const linkedPriceId = useCalc((state) => state.linkedPriceId);
  const sharedTotal = useActivityCharges((state) => sharedTotalOf(state.charges));
  const prices = usePrices((state) => state.prices);
  const percents = useActivityCharges((state) => state.percents);

  const others = useMemo<readonly ShareProduct[]>(
    () =>
      prices
        .filter((price) => price.id !== linkedPriceId)
        .map((price) => ({ volume: price.calcul.volume, percent: pinnedPercent(percents, price.id) })),
    [prices, linkedPriceId, percents],
  );
  const ownPercent = pinnedPercent(percents, linkedPriceId);
  const effective = useMemo(
    () => withSharedCharges(calcul, sharedTotal, others, ownPercent),
    [calcul, sharedTotal, others, ownPercent],
  );
  const outcome: Outcome = useMemo(() => computeOutcome(effective), [effective]);
  const baseline: Outcome = useMemo(
    () => (effective.modeResultat === "conseille" ? outcome : computeOutcome({ ...effective, modeResultat: "conseille" })),
    [effective, outcome],
  );

  return { calcul, linkedPriceId, sharedTotal, effective, outcome, baseline };
}
