/** Types publics du moteur de calcul. Montants en F CFA ; pourcentages en points (25 = 25 %). */

export interface CostLine {
  readonly quantity: number;
  readonly unitPrice: number;
  /** Part perdue (casse, invendus) en % de ce qu'on achète, de 0 à 50 : le coût réel est `coût ÷ (1 − perte)` (RG-13). */
  readonly lossPct?: number;
}

export interface RoundingOptions {
  readonly enabled: boolean;
  /** Pas d'arrondi en F (5, 25, 50, 100, 500…). Ignoré si `enabled` est faux. */
  readonly step: number;
}

export type VatBase = "HT" | "TTC";

export interface VatOptions {
  readonly enabled: boolean;
  /** Prix de référence : arrondi, concurrent et prix saisi sont exprimés dans cette base. */
  readonly base: VatBase;
  /** Taux en %, 18 par défaut. */
  readonly ratePct?: number;
}

/** Entrées communes au calcul d'un prix et à l'analyse d'un prix imposé. */
export interface AnalysisInput {
  readonly directLines: readonly CostLine[];
  /** Charges fixes mensuelles, un montant par charge. */
  readonly fixedMonthly: readonly number[];
  readonly monthlyVolume: number;
  /** Frais de paiement, % du prix HT (0–20). */
  readonly feePct: number;
  readonly rounding: RoundingOptions;
  readonly vat: VatOptions;
}

/** Marge voulue : un pourcentage du prix, ou un montant en F par unité (RG-25). L'un ou l'autre, jamais les deux. */
export type MarginChoice =
  | { readonly marginPct: number; readonly marginAmount?: undefined }
  | { readonly marginAmount: number; readonly marginPct?: undefined };

export type PricingInput = AnalysisInput & MarginChoice;

export type PricingError =
  | "INVALID_INPUT"
  | "INVALID_VOLUME"
  | "NO_COST"
  | "MARGIN_FEES_TOO_HIGH";

export interface PriceBreakdown {
  readonly directCost: number;
  readonly fixedTotal: number;
  readonly fixedPerUnit: number;
  /** Coût de revient : coût direct + part des charges fixes. */
  readonly fullCost: number;
  /** Prix HT avant arrondi (en analyse : le prix HT imposé). */
  readonly rawPrice: number;
  readonly priceExclVat: number;
  readonly vat: number;
  readonly priceInclVat: number;
  /** Prix affiché au client dans la base choisie (TTC en mode TTC, sinon HT). */
  readonly customerPrice: number;
  readonly fee: number;
  readonly margin: number;
  /** Marge ÷ prix de vente HT. */
  readonly markupRate: number;
  /** Marge ÷ coût de revient. */
  readonly marginRate: number;
  /** Prix HT ÷ coût direct ; `null` sans coût direct. */
  readonly coefficient: number | null;
  /** Ventes minimales par mois ; `null` si la contribution est nulle ou négative. */
  readonly breakEvenUnits: number | null;
  /** Chiffre d'affaires HT au seuil (`seuil × prix HT`) ; `null` sans seuil (RG-19). */
  readonly breakEvenRevenue: number | null;
  /** Jours de vente nécessaires sur un mois de 30 jours, au rythme du volume prévu ; `null` sans seuil (RG-19). */
  readonly breakEvenDays: number | null;
  /** Part des ventes prévues qu'on peut perdre avant de perdre de l'argent : `(volume − seuil) ÷ volume`, négative sous le seuil ; `null` sans seuil (RG-19). */
  readonly safetyMargin: number | null;
  readonly monthlyProfit: number;
  /** Prix HT minimal pour ne pas perdre sur chaque unité. */
  readonly floorPrice: number;
  /** Prix HT minimal pour couvrir toutes les charges. */
  readonly equilibriumPrice: number;
}

export type PricingResult =
  | { readonly ok: true; readonly data: PriceBreakdown }
  | { readonly ok: false; readonly reason: PricingError };

export type PriceVerdict = "LOSS_PER_SALE" | "FIXED_COSTS_NOT_COVERED" | "PROFITABLE";

export type AnalysisResult =
  | { readonly ok: true; readonly data: PriceBreakdown; readonly verdict: PriceVerdict }
  | { readonly ok: false; readonly reason: PricingError };

export type CompetitorKind = "COMPETITOR_BELOW_COST" | "PRICIER" | "CHEAPER" | "ALIGNED";

export interface CompetitorComparison {
  readonly kind: CompetitorKind;
  /** (votre prix − prix concurrent) ÷ prix concurrent, dans la base choisie. */
  readonly deltaRatio: number;
  /** Perte par unité si vous vous alignez (concurrent sous le coût de revient). */
  readonly shortfallPerUnit?: number;
  /** Votre taux de marque si vous vous alignez sur un concurrent moins cher. */
  readonly marginRateAtCompetitor?: number;
}

export type CompetitorResult =
  | { readonly ok: true; readonly data: CompetitorComparison }
  | { readonly ok: false; readonly reason: "INVALID_INPUT" };

/** Résultat d'une remise (RG-16). */
export type DiscountImpact =
  | {
      readonly kind: "MORE_SALES";
      /** Prix HT après remise. */
      readonly discountedPrice: number;
      /** Hausse de volume nécessaire pour gagner autant : 0,5 = 50 % de ventes en plus. */
      readonly extraVolumeRatio: number;
      readonly requiredVolume: number;
    }
  | { readonly kind: "LOSS_PER_SALE"; readonly discountedPrice: number }
  | { readonly kind: "NO_CONTRIBUTION" };

export type DiscountResult =
  | { readonly ok: true; readonly data: DiscountImpact }
  | { readonly ok: false; readonly reason: PricingError };

/** Résultat du coût cible (RG-17). `gap` : positif = coût trop haut de ce montant, négatif = marge de manœuvre. */
export type TargetCostImpact =
  | {
      readonly kind: "TOO_EXPENSIVE" | "WITHIN_TARGET";
      readonly maxDirectCost: number;
      readonly currentDirectCost: number;
      readonly gap: number;
    }
  | { readonly kind: "UNREACHABLE"; readonly currentDirectCost: number };

export type TargetCostResult =
  | { readonly ok: true; readonly data: TargetCostImpact }
  | { readonly ok: false; readonly reason: PricingError };

/** Un mois de la projection (RG-21) ; montants HT en F. */
export interface ProjectedMonth {
  readonly volume: number;
  readonly revenue: number;
  readonly costs: number;
  readonly result: number;
}

export interface YearProjection {
  readonly months: readonly ProjectedMonth[];
  readonly totals: ProjectedMonth;
  /** Rang (1 à 12) du premier mois bénéficiaire ; `null` si aucun. */
  readonly firstProfitableMonth: number | null;
}

export type ProjectionResult =
  | { readonly ok: true; readonly data: YearProjection }
  | { readonly ok: false; readonly reason: PricingError };

/** Le prévu d'un mois (RG-22) : montants HT en F, frais en %. */
export interface VariancePlan {
  readonly volume: number;
  readonly priceExclVat: number;
  readonly unitCost: number;
  readonly fixedCosts: number;
  readonly feePct: number;
}

/** Le réel du même mois (RG-22). */
export interface VarianceActual {
  readonly volume: number;
  readonly priceExclVat: number;
  readonly unitCost: number;
  readonly fixedCosts: number;
}

/** Écart décomposé : `gap` = somme des quatre effets (RG-22). */
export interface VarianceBreakdown {
  readonly plannedResult: number;
  readonly actualResult: number;
  readonly gap: number;
  readonly volumeEffect: number;
  readonly priceEffect: number;
  readonly costEffect: number;
  readonly fixedEffect: number;
}

export type VarianceResult =
  | { readonly ok: true; readonly data: VarianceBreakdown }
  | { readonly ok: false; readonly reason: PricingError };
