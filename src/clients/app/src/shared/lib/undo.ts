import { toast } from "sonner";

export const UNDO_MS = 6000;

/** Message d'état avec « Annuler » : toute suppression d'un appui se rattrape (DESIGN.md « Lignes de détail »). */
export function toastUndo(message: string, undo: () => void): void {
  toast(message, { duration: UNDO_MS, action: { label: "Annuler", onClick: undo } });
}

/** Retire l'élément `id`, puis propose de le remettre à sa place. */
export function removeWithUndo<T extends { readonly id: string }>(
  message: string,
  items: readonly T[],
  id: string,
  remove: (id: string) => void,
  restore: (item: T, index: number) => void,
): void {
  const index = items.findIndex((item) => item.id === id);
  const item = items[index];
  if (item === undefined) return;
  remove(id);
  toastUndo(message, () => restore(item, index));
}
