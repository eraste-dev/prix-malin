/** Types d'activité et leurs défauts (docs/15, « Défauts par type d'activité » ; EXG-01). Textes provisoires. */

export type ActivityId = "resale" | "making" | "service";

export interface Activity {
  readonly id: ActivityId;
  readonly label: string;
  readonly example: string;
  /** Unité de vente proposée par défaut (EXG-02). */
  readonly unit: string;
  /** Pastilles de suggestion pour le coût direct (docs/15 E03). */
  readonly costSuggestions: readonly string[];
  readonly marginPct: number;
  readonly feePct: number;
  /** Pas de l'arrondi supérieur, en F (RG-06). */
  readonly roundingStep: number;
  /** Les mots du métier : libellés et exemples des champs, selon ce qu'on vend. */
  readonly words: {
    readonly nameExample: string;
    readonly unitLabel: string;
    readonly unitExample: string;
    readonly volumeLabel: string;
    readonly volumeExample: string;
    readonly costTitle: string;
    readonly costExample: string;
  };
}

export const ACTIVITIES: readonly Activity[] = [
  {
    id: "resale",
    label: "Achat-revente",
    example: "J'achète pour revendre",
    unit: "pièce",
    costSuggestions: ["Prix d'achat", "Emballage", "Pertes"],
    marginPct: 20,
    feePct: 1,
    roundingStep: 500,
    words: {
      nameExample: "Sac de riz 5 kg",
      unitLabel: "Vendu par",
      unitExample: "sac",
      volumeLabel: "Ventes par mois",
      volumeExample: "100",
      costTitle: "Coûts directs par unité",
      costExample: "Prix d'achat",
    },
  },
  {
    id: "making",
    label: "Je fabrique",
    example: "Je prépare ce que je vends",
    unit: "unité",
    costSuggestions: ["Matières premières", "Emballage", "Pertes"],
    marginPct: 25,
    feePct: 1,
    roundingStep: 25,
    words: {
      nameExample: "Jus de bissap",
      unitLabel: "Vendu par",
      unitExample: "bouteille",
      volumeLabel: "Ventes par mois",
      volumeExample: "2 000",
      costTitle: "Coûts directs par unité",
      costExample: "Matières premières",
    },
  },
  {
    id: "service",
    label: "Prestation",
    example: "Je vends un service",
    unit: "prestation",
    costSuggestions: ["Déplacement", "Matériel", "Pertes"],
    marginPct: 30,
    feePct: 0,
    roundingStep: 500,
    words: {
      nameExample: "Tresses à domicile",
      unitLabel: "Facturé par",
      unitExample: "séance, heure",
      volumeLabel: "Prestations par mois",
      volumeExample: "40",
      costTitle: "Coûts par prestation",
      costExample: "Produits utilisés",
    },
  },
];

export const DEFAULT_ACTIVITY_ID: ActivityId = "making";

export function findActivity(id: ActivityId): Activity {
  const found = ACTIVITIES.find((activity) => activity.id === id);
  // Table exhaustive par construction ; repli sur le type par défaut plutôt qu'une exception.
  return found ?? (ACTIVITIES.find((a) => a.id === DEFAULT_ACTIVITY_ID) as Activity);
}
