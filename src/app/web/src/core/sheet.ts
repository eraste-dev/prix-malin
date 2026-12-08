import { z } from "zod";
import { cashSchema } from "./cash";
import { calculSchema, chargeLineSchema, type Calcul, type ChargeLineItem } from "./model";

/** Une feuille de travail : des produits et les charges du mois qu'ils portent ensemble (ADR-0019). */
export const sheetSchema = z.object({
  id: z.string().min(1).max(64),
  nom: z.string().max(80),
  charges: z.array(chargeLineSchema).max(50),
  /** Part d'un produit fixée à la main, en %, par identifiant de calcul. */
  percents: z.record(z.string(), z.number().min(0).max(100)),
  produits: z.array(calculSchema).min(1).max(200),
  /** Trésorerie du mois (RG-24). Absent des feuilles plus anciennes. */
  caisse: cashSchema.optional(),
});

export type Sheet = z.infer<typeof sheetSchema>;

export const sheetChargesOf = (sheet: Pick<Sheet, "charges">): number =>
  sheet.charges.reduce((sum, line) => sum + line.amount, 0);

/** Ce qui existait avant les feuilles. */
export interface LegacyData {
  readonly prices: readonly { readonly id: string; readonly nom: string; readonly calcul: Calcul }[];
  readonly drafts: readonly { readonly calcul: Calcul; readonly linkedPriceId: string | null }[];
  readonly charges: readonly ChargeLineItem[];
  readonly percents: Readonly<Record<string, number>>;
}

interface LegacyProduct {
  readonly calcul: Calcul;
  readonly priceId: string | null;
}

/** Un brouillon rattaché à un prix est plus récent que lui : il le remplace. Les brouillons vierges sont oubliés. */
function legacyProducts({ prices, drafts }: LegacyData): readonly LegacyProduct[] {
  const saved = prices.map((price) => {
    const draft = drafts.find((item) => item.linkedPriceId === price.id);
    return { calcul: { ...(draft?.calcul ?? price.calcul), id: price.id, nom: price.nom }, priceId: price.id };
  });
  const loose = drafts
    .filter((draft) => !saved.some((item) => item.priceId === draft.linkedPriceId))
    .filter(({ calcul }) => calcul.nom.trim() !== "" || calcul.volume !== null || calcul.coutDirect.total !== null || calcul.coutDirect.lignes.length > 0 || ownCharges(calcul).length > 0)
    .map(({ calcul }) => ({ calcul, priceId: null }));
  return [...saved, ...loose];
}

/** Charges propres d'un produit, en lignes de feuille. */
function ownCharges({ chargesFixes }: Calcul): ChargeLineItem[] {
  if (chargesFixes.mode === "detail") return chargesFixes.lignes.map((line) => ({ ...line }));
  return chargesFixes.total === null ? [] : [{ id: "charges", label: "Autres charges", amount: chargesFixes.total }];
}

/** Reprise sans changer aucun prix : les charges partagées ensemble, chaque produit à charges propres à part. */
export function sheetsFromLegacy(data: LegacyData): readonly Sheet[] {
  const products = legacyProducts(data);
  const isShared = ({ calcul }: LegacyProduct): boolean => calcul.chargesFixes.source === "activite" && data.charges.length > 0;
  const shared = products.filter(isShared);
  const sharedSheet: readonly Sheet[] =
    shared.length === 0
      ? []
      : [
          {
            id: "feuille-activite",
            nom: "Mon activité",
            charges: data.charges.map((line) => ({ ...line })),
            percents: Object.fromEntries(
              shared.flatMap(({ calcul, priceId }) =>
                priceId !== null && Object.hasOwn(data.percents, priceId) ? [[calcul.id, data.percents[priceId]!]] : [],
              ),
            ),
            produits: shared.map((item) => item.calcul),
          },
        ];
  const own = products
    .filter((item) => !isShared(item))
    .map(({ calcul }, index) => ({
      id: `feuille-${calcul.id}`.slice(0, 64),
      nom: calcul.nom.trim() === "" ? `Feuille ${index + 1}` : calcul.nom,
      charges: ownCharges(calcul),
      percents: {},
      produits: [calcul],
    }));
  return [...sharedSheet, ...own];
}
