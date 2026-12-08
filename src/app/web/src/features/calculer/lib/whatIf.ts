import { analyzePrice } from "@prix-malin/domain";
import { toAnalysisInput, type Calcul } from "@/core/model";

export type WhatIfResult = { readonly ok: true; readonly before: number; readonly after: number } | { readonly ok: false };

/**
 * « Et si ? » (RG-18) : au même prix de vente, que devient le bénéfice du mois si les achats changent de
 * `costChangePct` % et les ventes de `volumeChangePct` % ? Le prix est exprimé dans la base affichée (HT ou TTC).
 */
export function whatIf(calcul: Calcul, price: number, costChangePct: number, volumeChangePct: number): WhatIfResult {
  const input = toAnalysisInput(calcul);
  const before = analyzePrice(input, price);
  const after = analyzePrice(
    {
      ...input,
      directLines: input.directLines.map((line) => ({ ...line, unitPrice: line.unitPrice * (1 + costChangePct / 100) })),
      monthlyVolume: Math.max(1, Math.round(input.monthlyVolume * (1 + volumeChangePct / 100))),
    },
    price,
  );
  if (!before.ok || !after.ok) return { ok: false };
  return { ok: true, before: before.data.monthlyProfit, after: after.data.monthlyProfit };
}
