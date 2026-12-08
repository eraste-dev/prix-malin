import { DEFAULT_VAT_RATE_PCT, MAX_LOSS_PCT, type AnalysisInput, type CostLine, type PricingInput } from "@prix-malin/domain";
import { z } from "zod";
import { DEFAULT_ACTIVITY_ID, findActivity, type ActivityId } from "./activity";

/*
 * Modèle du calcul (docs/15, « Modèle de données manipulé »). Tout ce qui est lu depuis le stockage passe par
 * ces schémas (NFR-09) ; les données sont versionnées (`schema`) pour pouvoir migrer plus tard (ADR-0012).
 */

export const SCHEMA_VERSION = 1 as const;

/** Nombre de mois de la projection (RG-21). */
export const PROJECTION_MONTHS = 12;
const flatProjection = () => ({ mode: "pourcent" as const, valeurs: Array.from({ length: PROJECTION_MONTHS }, () => 100) });

/** Taux de TVA maximal que l'on laisse saisir (RG-06) ; la valeur par défaut est celle du moteur. */
export const MAX_VAT_RATE_PCT = 30;

const amount = z.number().int().min(0).max(1_000_000_000);
const quantity = z.number().min(0).max(1_000_000);
const idString = z.string().min(1).max(64);
const shortText = z.string().max(80);
const modeSchema = z.enum(["total", "detail"]);

export const costLineSchema = z.object({ id: idString, label: shortText, quantity, unitPrice: amount });
export const chargeLineSchema = z.object({ id: idString, label: shortText, amount });
/** Matière première : prix d'un achat (sac, carton…) et nombre d'unités vendables qu'il permet de produire (RG-28). */
export const materialSchema = z.object({
  id: idString,
  label: shortText,
  prix: amount,
  unite: z.string().max(20),
  rendement: z.number().min(0).max(1_000_000),
});
/** Frais lié aux ventes : un montant par vente, ou par mois (réparti sur le volume), RG-26. */
export const variableFeeSchema = z.object({ id: idString, label: shortText, montant: amount, par: z.enum(["vente", "mois"]) });

export const calculSchema = z.object({
  schema: z.literal(SCHEMA_VERSION),
  id: idString,
  type: z.enum(["resale", "making", "service"]),
  nom: shortText,
  unite: z.string().max(40),
  coutDirect: z.object({
    mode: modeSchema,
    total: amount.nullable(),
    lignes: z.array(costLineSchema).max(50),
    /** Part de ce qu'on achète qui se perd (casse, invendus), de 0 à 50 % (RG-13). Absent des anciens enregistrements. */
    pertePct: z.number().min(0).max(MAX_LOSS_PCT).default(0),
  }),
  chargesFixes: z.object({
    mode: modeSchema,
    total: amount.nullable(),
    lignes: z.array(chargeLineSchema).max(50),
    source: z.enum(["propre", "activite"]),
  }),
  /** Projection sur 12 mois : par mois, des ventes en unités ou en % des ventes par mois (RG-21). Absente des anciens enregistrements. */
  projection: z
    .object({
      mode: z.enum(["unites", "pourcent"]),
      valeurs: z.array(z.number().min(0).max(1_000_000_000)).length(PROJECTION_MONTHS),
    })
    .default(flatProjection),
  /** Matières premières de « Je fabrique », ajoutées au coût direct. Absent des anciens enregistrements. */
  matieres: z.array(materialSchema).max(30).default([]),
  /** Frais variables (transport, commissions, gaz…), ajoutés au coût direct. Absent des anciens enregistrements. */
  fraisVariables: z.array(variableFeeSchema).max(20).default([]),
  volume: z.number().int().min(1).max(1_000_000_000).nullable(),
  marge: z.number().min(0).max(70),
  /** Marge en pourcentage du prix (RG-04) ou en montant fixe par unité (RG-25). Absent des anciens enregistrements. */
  margeMode: z.enum(["pourcent", "montant"]).default("pourcent"),
  margeMontant: amount.nullable().default(null),
  frais: z.number().min(0).max(20),
  arrondi: z.object({ actif: z.boolean(), pas: z.number().min(1).max(100_000) }),
  tva: z.object({
    actif: z.boolean(),
    base: z.enum(["HT", "TTC"]),
    /** Taux en % (0 à 30), 18 par défaut ; absent des anciens enregistrements. */
    taux: z.number().min(0).max(MAX_VAT_RATE_PCT).default(DEFAULT_VAT_RATE_PCT),
  }),
  concurrent: amount.nullable(),
  prixActuel: amount.nullable(),
  modeResultat: z.enum(["conseille", "monPrix"]),
  /** Le rappel « Avez-vous compté votre salaire ? » a été vu pour ce calcul (une fois par calcul). */
  remunerationRappelVu: z.boolean(),
  creeLe: z.string().max(40),
  modifieLe: z.string().max(40),
});

export type Calcul = z.infer<typeof calculSchema>;
export type CostLineItem = z.infer<typeof costLineSchema>;
export type ChargeLineItem = z.infer<typeof chargeLineSchema>;
export type VariableFeeItem = z.infer<typeof variableFeeSchema>;
export type MaterialItem = z.infer<typeof materialSchema>;
export type InputMode = z.infer<typeof modeSchema>;
export type ResultMode = Calcul["modeResultat"];

/** Identifiant unique ; `crypto.randomUUID` n'existe pas hors contexte sécurisé (HTTP sur réseau local). */
export function newId(): string {
  const cryptoApi = globalThis.crypto;
  if (cryptoApi !== undefined && typeof cryptoApi.randomUUID === "function") return cryptoApi.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

interface NewCalculOptions {
  readonly now?: string;
  readonly id?: string;
}

/** Un calcul vierge pour ce type d'activité, avec ses défauts (docs/15). */
export function newCalcul(type: ActivityId = DEFAULT_ACTIVITY_ID, options: NewCalculOptions = {}): Calcul {
  const activity = findActivity(type);
  const now = options.now ?? new Date().toISOString();
  return {
    schema: SCHEMA_VERSION,
    id: options.id ?? newId(),
    type,
    nom: "",
    unite: activity.unit,
    coutDirect: { mode: "total", total: null, lignes: [], pertePct: 0 },
    chargesFixes: { mode: "total", total: null, lignes: [], source: "propre" },
    matieres: [],
    fraisVariables: [],
    projection: flatProjection(),
    volume: null,
    marge: activity.marginPct,
    margeMode: "pourcent",
    margeMontant: null,
    frais: activity.feePct,
    arrondi: { actif: true, pas: activity.roundingStep },
    tva: { actif: false, base: "HT", taux: DEFAULT_VAT_RATE_PCT },
    concurrent: null,
    prixActuel: null,
    modeResultat: "conseille",
    remunerationRappelVu: false,
    creeLe: now,
    modifieLe: now,
  };
}

/** Passe à un autre type : applique ses défauts de marge, frais et arrondi, garde les montants (EXG-03). */
export function applyType(calcul: Calcul, type: ActivityId): Calcul {
  const next = findActivity(type);
  const previous = findActivity(calcul.type);
  return {
    ...calcul,
    type,
    marge: next.marginPct,
    frais: next.feePct,
    arrondi: { actif: true, pas: next.roundingStep },
    // Une unité saisie par l'utilisateur est conservée ; l'unité par défaut suit le type.
    unite: calcul.unite === previous.unit ? next.unit : calcul.unite,
  };
}

/** Le calcul a-t-il été réglé à la main (marge, frais, arrondi, TVA) ? Les montants saisis ne comptent pas (EXG-03). */
export function isCalculModified(calcul: Calcul): boolean {
  const defaults = findActivity(calcul.type);
  return (
    calcul.marge !== defaults.marginPct ||
    calcul.frais !== defaults.feePct ||
    !calcul.arrondi.actif ||
    calcul.arrondi.pas !== defaults.roundingStep ||
    calcul.tva.actif ||
    calcul.margeMode !== "pourcent"
  );
}

/** Évite les décimales parasites des flottants (0,1 × 3). */
const tidy = (value: number): number => Math.round(value * 1_000_000) / 1_000_000;

/** Coût d'une matière par unité produite : prix d'achat ÷ rendement ; 0 tant que le rendement manque (RG-28). */
export function materialCostOf(material: MaterialItem): number {
  return material.rendement > 0 ? tidy(material.prix / material.rendement) : 0;
}

/** Total des matières premières par unité produite (RG-28). */
export function materialsTotalOf(calcul: Calcul): number {
  return tidy(calcul.matieres.reduce((sum, material) => sum + materialCostOf(material), 0));
}

/** Coût direct par unité (saisi + matières premières), ou `null` tant que rien n'est saisi. */
export function directTotalOf(calcul: Calcul): number | null {
  const { mode, total, lignes } = calcul.coutDirect;
  const entered = mode === "total" ? total : lignes.length === 0 ? null : tidy(lignes.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0));
  if (calcul.matieres.length === 0) return entered;
  return tidy((entered ?? 0) + materialsTotalOf(calcul));
}

/** Charges fixes du mois, ou `null` tant que rien n'est saisi. */
export function chargesTotalOf(calcul: Calcul): number | null {
  const { mode, total, lignes } = calcul.chargesFixes;
  if (mode === "total") return total;
  return lignes.length === 0 ? null : tidy(lignes.reduce((sum, line) => sum + line.amount, 0));
}

/** Applique la part perdue à chaque ligne de coût ; aucune clé quand il n'y a pas de perte (RG-13). */
function withLoss(lines: readonly CostLine[], lossPct: number): readonly CostLine[] {
  return lossPct > 0 ? lines.map((line) => ({ ...line, lossPct })) : lines;
}

/** Lignes de coût direct telles que saisies (total unique, ou détail). */
function enteredLines(calcul: Calcul): readonly CostLine[] {
  const { coutDirect } = calcul;
  if (coutDirect.mode === "detail") {
    return coutDirect.lignes.map((line) => ({ quantity: line.quantity, unitPrice: line.unitPrice }));
  }
  return coutDirect.total === null ? [] : [{ quantity: 1, unitPrice: coutDirect.total }];
}

/** Une ligne par matière première : prix d'achat ÷ rendement (RG-28). */
function materialLines(calcul: Calcul): readonly CostLine[] {
  return calcul.matieres.filter((material) => material.rendement > 0).map((material) => ({ quantity: 1, unitPrice: materialCostOf(material) }));
}

/** Frais variables convertis en coût par vente ; un frais mensuel est réparti sur le volume (ignoré sans volume). */
function feeLines(calcul: Calcul): readonly CostLine[] {
  return calcul.fraisVariables.flatMap((fee) => {
    if (fee.par === "vente") return [{ quantity: 1, unitPrice: fee.montant }];
    return calcul.volume === null ? [] : [{ quantity: 1, unitPrice: fee.montant / calcul.volume }];
  });
}

/** Total des frais variables par vente (RG-26). */
export function feesPerSaleOf(calcul: Calcul): number {
  return tidy(feeLines(calcul).reduce((sum, line) => sum + line.unitPrice, 0));
}

/** Entrées du moteur pour analyser un prix imposé (pas de marge souhaitée). */
export function toAnalysisInput(calcul: Calcul): AnalysisInput {
  const { coutDirect, chargesFixes } = calcul;
  return {
    directLines: [...withLoss([...enteredLines(calcul), ...materialLines(calcul)], coutDirect.pertePct), ...feeLines(calcul)],
    fixedMonthly:
      chargesFixes.mode === "total"
        ? chargesFixes.total === null
          ? []
          : [chargesFixes.total]
        : chargesFixes.lignes.map((line) => line.amount),
    monthlyVolume: calcul.volume ?? 0,
    feePct: calcul.frais,
    rounding: { enabled: calcul.arrondi.actif, step: calcul.arrondi.pas },
    vat: { enabled: calcul.tva.actif, base: calcul.tva.base, ratePct: calcul.tva.taux },
  };
}

/** Entrées du moteur pour calculer le prix conseillé. */
export function toPricingInput(calcul: Calcul): PricingInput {
  const analysis = toAnalysisInput(calcul);
  return calcul.margeMode === "montant"
    ? { ...analysis, marginAmount: calcul.margeMontant ?? 0 }
    : { ...analysis, marginPct: calcul.marge };
}
