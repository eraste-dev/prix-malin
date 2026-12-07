/** Niveaux de lecture (docs/21 §3, Q-38) : le même calcul, révélé progressivement. Textes provisoires. */
export type Level = 1 | 2 | 3;

export const LEVELS: readonly { readonly value: Level; readonly label: string; readonly help: string }[] = [
  { value: 1, label: "Mon prix", help: "L'essentiel : votre prix, ce que vous gardez, et si vos coûts sont couverts." },
  {
    value: 2,
    label: "Mes marges",
    help: "Plus d'outils : seuil de rentabilité, effet d'une remise, coût d'achat à viser, pertes, « et si ? »…",
  },
  {
    value: 3,
    label: "Mon pilotage",
    help: "Tout le niveau précédent, plus le suivi de vos mois : prévu et réel, écarts, projection.",
  },
];
