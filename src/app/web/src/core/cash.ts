import { z } from "zod";

const amount = z.number().min(0).max(1_000_000_000).nullable();

/** Ce qu'il faut savoir en plus du résultat pour estimer la caisse (RG-24). */
export const cashSchema = z.object({
  owedStart: amount,
  owedEnd: amount,
  stockStart: amount,
  stockEnd: amount,
  wear: amount,
});
export type Cash = z.infer<typeof cashSchema>;

export const EMPTY_CASH: Cash = { owedStart: null, owedEnd: null, stockStart: null, stockEnd: null, wear: null };

export interface CashEstimate {
  /** Ce que les clients doivent en plus (négatif : ils ont remboursé). */
  readonly owedChange: number;
  readonly stockChange: number;
  readonly wear: number;
  /** Variation estimée de l'argent en caisse sur le mois. */
  readonly cash: number;
}

/** Un couple début / fin incomplet ne compte pas : rien n'est deviné. */
const change = (start: number | null, end: number | null): number => (start === null || end === null ? 0 : end - start);

/** RG-24 : variation de caisse ≈ résultat − hausse des créances − hausse du stock + amortissement. */
export function estimateCash(profit: number, input: Cash): CashEstimate {
  const owedChange = change(input.owedStart, input.owedEnd);
  const stockChange = change(input.stockStart, input.stockEnd);
  const wear = input.wear ?? 0;
  return { owedChange, stockChange, wear, cash: Math.round(profit - owedChange - stockChange + wear) };
}
