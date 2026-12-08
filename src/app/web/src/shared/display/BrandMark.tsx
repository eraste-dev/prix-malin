import { Tag } from "lucide-react";

/** Le logo : une étiquette de prix sur terracotta (l'icône de l'app), suivie du nom. */
export function BrandMark() {
  return (
    <span className="inline-flex items-center gap-3">
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
        <Tag className="size-5" aria-hidden="true" />
      </span>
      <span className="text-xl font-semibold">Prix Malin</span>
    </span>
  );
}
