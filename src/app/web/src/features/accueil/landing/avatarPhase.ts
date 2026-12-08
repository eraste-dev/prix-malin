/** Ce que fait la démo de droite, que l'avatar commente : rien, saisie des chiffres, prix affiché. */
export type AvatarPhase = "idle" | "typing" | "result";

export const BUBBLES: Readonly<Record<AvatarPhase, string>> = {
  idle: "Regardez, je vous montre.",
  typing: "Je note vos chiffres…",
  result: "Voilà votre prix, marge comprise !",
};

/** Ce que dit l'avatar quand on le touche : la phrase suivante à chaque fois. */
export const POKES = ["Trois nombres suffisent.", "Votre marge est dans le prix.", "Sans internet, sans compte."] as const;
