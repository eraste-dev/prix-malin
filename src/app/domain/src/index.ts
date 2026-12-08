export { analyzePrice, compareWithCompetitor } from "./analysis";
export { DEFAULT_VAT_RATE_PCT, MAX_FEE_PCT, MAX_LOSS_PCT, MAX_MARGIN_PCT } from "./context";
export { discountImpact, projectYear, targetCost } from "./management";
export { computePrice } from "./pricing";
export { analyzeVariance } from "./variance";
export type {
  AnalysisInput,
  AnalysisResult,
  CompetitorComparison,
  CompetitorKind,
  CompetitorResult,
  CostLine,
  DiscountImpact,
  DiscountResult,
  MarginChoice,
  PriceBreakdown,
  PriceVerdict,
  PricingError,
  PricingInput,
  PricingResult,
  ProjectedMonth,
  ProjectionResult,
  RoundingOptions,
  TargetCostImpact,
  TargetCostResult,
  VatBase,
  YearProjection,
  VarianceActual,
  VarianceBreakdown,
  VariancePlan,
  VarianceResult,
  VatOptions,
} from "./types";
