import type { Calcul } from "@/core/model";

/*
 * Charges partagées entre produits (E10, EXG-16). Règle par défaut, à confirmer (Q-27) : chaque produit porte une
 * part des charges **proportionnelle à ses ventes mensuelles**. Un produit qui se vend deux fois plus porte deux fois
 * plus de charges, et la somme des parts égale toujours le total.
 *
 * Le propriétaire peut aussi **fixer à la main** la part d'un produit (en %). Les produits fixés prennent leur
 * pourcentage du total ; les autres se partagent le reste au prorata de leurs ventes.
 */

/** Un produit dans la répartition : ses ventes mensuelles et, s'il est réglé à la main, sa part en % (0 à 100). */
export interface ShareProduct {
  readonly volume: number | null;
  readonly percent: number | null;
}

const FULL = 100;

/** La part fixée à la main pour ce produit, ou `null` (automatique). Ne lit que les clés propres de l'objet. */
export function pinnedPercent(percents: Readonly<Record<string, number>>, priceId: string | null): number | null {
  return priceId !== null && Object.hasOwn(percents, priceId) ? percents[priceId]! : null;
}

const isPinned = (product: ShareProduct): product is ShareProduct & { readonly percent: number } =>
  product.percent !== null;

const hasVolume = (product: ShareProduct): product is ShareProduct & { readonly volume: number } =>
  product.volume !== null && product.volume > 0;

/**
 * La part du produit, en F par mois ; `null` tant que ni son volume de ventes ni un réglage manuel ne la déterminent.
 * Les parts fixées dépassant 100 % au total sont ramenées proportionnellement à 100 %.
 */
export function allocateShare(total: number, self: ShareProduct, others: readonly ShareProduct[]): number | null {
  const everyone = [self, ...others];
  const pinnedSum = everyone.filter(isPinned).reduce((sum, product) => sum + product.percent, 0);
  const scale = pinnedSum > FULL ? FULL / pinnedSum : 1;

  if (isPinned(self)) return Math.round((total * self.percent * scale) / FULL);

  if (!hasVolume(self)) return null;
  const remaining = total * (1 - Math.min(pinnedSum, FULL) / FULL);
  const volumeSum = everyone.filter((product) => !isPinned(product) && hasVolume(product)).reduce(
    (sum, product) => sum + (product.volume ?? 0),
    0,
  );
  return Math.round((remaining * self.volume) / volumeSum);
}

/** La part du produit au prorata pur de ses ventes (sans réglage manuel). */
export function sharedShare(total: number, volume: number | null, otherVolumes: readonly number[]): number | null {
  return allocateShare(
    total,
    { volume, percent: null },
    otherVolumes.map((other) => ({ volume: other, percent: null })),
  );
}

/**
 * Le calcul tel que le moteur doit le voir : si les charges viennent de l'activité, le total est la part du
 * produit. Sinon (charges propres, ou rien de partagé), le calcul est rendu tel quel.
 * `ownPercent` est la part fixée à la main pour ce produit (`null` = automatique).
 */
export function withSharedCharges(
  calcul: Calcul,
  sharedTotal: number,
  others: readonly ShareProduct[],
  ownPercent: number | null = null,
): Calcul {
  if (calcul.chargesFixes.source !== "activite" || sharedTotal <= 0) return calcul;
  const share = allocateShare(sharedTotal, { volume: calcul.volume, percent: ownPercent }, others);
  return { ...calcul, chargesFixes: { mode: "total", total: share, lignes: [], source: "activite" } };
}
