/** Les raccourcis (EXG-66). Tous avec Alt : aucun ne se déclenche en tapant du texte. */
export const SHORTCUTS = [
  { keys: "alt+n", shown: "Alt + N", label: "Ajouter un produit à la feuille" },
  { keys: "alt+shift+n", shown: "Alt + Maj + N", label: "Nouvelle feuille" },
  { keys: "alt+1", shown: "Alt + 1", label: "Accueil" },
  { keys: "alt+2", shown: "Alt + 2", label: "Calculer" },
  { keys: "alt+3", shown: "Alt + 3", label: "Mes feuilles" },
  { keys: "alt+4", shown: "Alt + 4", label: "Guides" },
  { keys: "alt+5", shown: "Alt + 5", label: "Préférences" },
  { keys: "alt+a", shown: "Alt + A", label: "Afficher cette aide" },
] as const;

/** Ouvre l'aide depuis un autre écran. */
export const OPEN_SHORTCUTS = "pm:raccourcis";
