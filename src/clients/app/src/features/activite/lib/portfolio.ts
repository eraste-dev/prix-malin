import { computeOutcome } from "@/core/outcome";
import type { SavedPrice } from "@/data/stores/index";

export interface PortfolioRow {
  readonly id: string;
  readonly nom: string;
  /** Ce que le produit rapporte par mois avant charges fixes : contribution par vente × ventes (RG-20). */
  readonly monthlyContribution: number;
  /** Part du total (0 à 1). */
  readonly share: number;
  readonly revenue: number;
}

export interface Portfolio {
  readonly rows: readonly PortfolioRow[];
  readonly totalContribution: number;
  readonly totalRevenue: number;
  /** Marge moyenne avant charges fixes : contribution totale ÷ chiffre d'affaires HT total ; `null` sans vente. */
  readonly weightedMargin: number | null;
}

/** Qui paie les charges ? (RG-20) : chaque prix enregistré avec des ventes et un résultat calculable, du plus contributeur au moins. */
export function portfolioOf(prices: readonly SavedPrice[]): Portfolio {
  const raw = prices.flatMap((price) => {
    const volume = price.calcul.volume;
    if (volume === null) return [];
    const outcome = computeOutcome(price.calcul);
    if ("message" in outcome) return [];
    const { priceExclVat, fee, directCost } = outcome.data;
    return [{ id: price.id, nom: price.nom, monthlyContribution: (priceExclVat - fee - directCost) * volume, revenue: priceExclVat * volume }];
  });
  const totalContribution = raw.reduce((sum, row) => sum + row.monthlyContribution, 0);
  const totalRevenue = raw.reduce((sum, row) => sum + row.revenue, 0);
  const rows = raw
    .map((row) => ({ ...row, share: totalContribution > 0 ? row.monthlyContribution / totalContribution : 0 }))
    .sort((a, b) => b.monthlyContribution - a.monthlyContribution);
  return { rows, totalContribution, totalRevenue, weightedMargin: totalRevenue > 0 ? totalContribution / totalRevenue : null };
}
