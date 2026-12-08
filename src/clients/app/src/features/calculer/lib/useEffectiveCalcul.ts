import { useMemo } from "react";
import { computeOutcome, type Outcome } from "@/core/outcome";
import { useCalc } from "@/data/storeContext";
import { productInSheet } from "@/shared/costs/sheet";

/**
 * Le calcul tel que le moteur le reçoit (avec sa part des charges de la feuille) et ses deux issues :
 * celle du mode affiché, et celle du prix conseillé, qui sert à débloquer les étapes quel que soit le mode.
 */
export function useEffectiveCalcul() {
  const calcul = useCalc((state) => state.calcul);
  const sheet = useCalc((state) => state.sheets.find((item) => item.id === state.sheetId)!);
  const effective = useMemo(() => productInSheet(sheet, calcul), [sheet, calcul]);
  const outcome: Outcome = useMemo(() => computeOutcome(effective), [effective]);
  const baseline: Outcome = useMemo(
    () => (effective.modeResultat === "conseille" ? outcome : computeOutcome({ ...effective, modeResultat: "conseille" })),
    [effective, outcome],
  );

  return { calcul, sheet, effective, outcome, baseline };
}
