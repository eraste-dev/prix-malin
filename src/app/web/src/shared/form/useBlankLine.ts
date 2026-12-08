import { useMemo } from "react";
import { newId } from "@/core/model";

/**
 * Un tableau de saisie montre toujours une ligne. Tant qu'il est vide, cette ligne n'existe qu'à l'écran
 * (une ligne enregistrée à 0 F compterait comme une saisie) ; elle est créée à la première frappe, sous le
 * même identifiant pour que le curseur ne bouge pas.
 */
export function useBlankLine<T extends { readonly id: string }>(
  lines: readonly T[],
  blank: Omit<T, "id">,
  onCreate: (line: T) => void,
  onUpdate: (id: string, patch: Partial<Omit<T, "id">>) => void,
) {
  const isEmpty = lines.length === 0;
  // Nouvel identifiant à chaque fois que le tableau redevient vide : « Annuler » peut ramener l'ancien.
  const blankId = useMemo(() => newId(), [isEmpty]);
  const blankLine = { ...blank, id: blankId } as T;

  return {
    isEmpty,
    shown: isEmpty ? [blankLine] : lines,
    update(id: string, patch: Partial<Omit<T, "id">>): void {
      if (isEmpty) onCreate({ ...blankLine, ...patch });
      else onUpdate(id, patch);
    },
    /** Avant d'ajouter une deuxième ligne : garder la ligne vide affichée. */
    keepBlank(): void {
      if (isEmpty) onCreate(blankLine);
    },
  };
}
