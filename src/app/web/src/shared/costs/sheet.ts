import type { Calcul } from "@/core/model";
import { computeOutcome } from "@/core/outcome";
import { sheetChargesOf, type Sheet } from "@/core/sheet";
import { pinnedPercent, withSharedCharges } from "./shared";

/** Le produit tel que le moteur doit le voir : il porte sa part des charges de la feuille. */
export function productInSheet(sheet: Sheet, product: Calcul): Calcul {
  const others = sheet.produits
    .filter((other) => other.id !== product.id)
    .map((other) => ({ volume: other.volume, percent: pinnedPercent(sheet.percents, other.id) }));
  const total = sheetChargesOf(sheet);
  if (total <= 0) {
    return { ...product, chargesFixes: { mode: "total", total: sheet.charges.length === 0 ? null : 0, lignes: [], source: "propre" } };
  }
  const shared: Calcul = { ...product, chargesFixes: { ...product.chargesFixes, source: "activite" } };
  const result = withSharedCharges(shared, total, others, pinnedPercent(sheet.percents, product.id));
  // Sans ventes, la part est inconnue : on laisse le total, et le moteur demande les ventes plutôt que les charges.
  return result.chargesFixes.total === null ? { ...result, chargesFixes: { ...result.chargesFixes, total } } : result;
}

export interface SheetRow {
  readonly id: string;
  readonly nom: string;
  readonly price: number;
  readonly revenue: number;
  /** Ce que le produit apporte par mois avant les charges (RG-20). */
  readonly contribution: number;
}

export interface SheetAnalysis {
  readonly rows: readonly SheetRow[];
  readonly revenue: number;
  readonly contribution: number;
  readonly charges: number;
  /** Résultat du mois : apport moins charges (RG-29). */
  readonly profit: number;
  /** Chiffre d'affaires qui couvre les charges, au même mélange de produits ; `null` sans charges ou sans apport (RG-29). */
  readonly breakEven: number | null;
  /** Produits sans prix ou sans ventes : non comptés. */
  readonly incomplete: number;
}

/** L'analyse finale d'une feuille (RG-29). */
export function analyzeSheet(sheet: Sheet): SheetAnalysis {
  const rows = sheet.produits.flatMap((product) => {
    const { volume } = product;
    if (volume === null) return [];
    const outcome = computeOutcome(productInSheet(sheet, product));
    if ("message" in outcome) return [];
    const { customerPrice, priceExclVat, fee, directCost } = outcome.data;
    return [
      {
        id: product.id,
        nom: product.nom,
        price: customerPrice,
        revenue: priceExclVat * volume,
        contribution: (priceExclVat - fee - directCost) * volume,
      },
    ];
  });
  const revenue = rows.reduce((sum, row) => sum + row.revenue, 0);
  const contribution = rows.reduce((sum, row) => sum + row.contribution, 0);
  const charges = sheetChargesOf(sheet);
  const breakEven = charges > 0 && contribution > 0 ? Math.ceil((charges * revenue) / contribution) : null;
  return { rows, revenue, contribution, charges, profit: contribution - charges, breakEven, incomplete: sheet.produits.length - rows.length };
}
