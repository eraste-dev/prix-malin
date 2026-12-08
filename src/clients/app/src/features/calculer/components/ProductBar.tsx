import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { computeOutcome } from "@/core/outcome";
import { useCalc, useStores } from "@/data/storeContext";
import { cn } from "@/lib/utils";
import { productInSheet } from "@/shared/costs/sheet";
import { UNDO_MS } from "@/shared/lib/undo";

const FOCUS_RING = "outline-offset-2 focus-visible:outline-3 focus-visible:outline-ring";

/** Les produits de la feuille ouverte : passer de l'un à l'autre, en ajouter, en retirer (DESIGN.md « Barre de produits »). */
export function ProductBar() {
  const stores = useStores();
  const sheet = useCalc((state) => state.sheets.find((item) => item.id === state.sheetId)!);
  const activeId = useCalc((state) => state.calcul.id);

  function priceOf(calcul: (typeof sheet.produits)[number]): string | null {
    const outcome = computeOutcome({ ...productInSheet(sheet, calcul), modeResultat: "conseille" });
    return "data" in outcome ? `${outcome.data.customerPrice.toLocaleString("fr-FR")} F` : null;
  }

  /** Un nouveau produit, curseur sur son nom. */
  function add(): void {
    stores.calc.getState().add();
    setTimeout(() => document.getElementById("nom")?.focus());
  }

  function remove(id: string, name: string): void {
    const removed = stores.calc.getState().remove(id);
    if (removed === null) return;
    toast(`« ${name} » retiré`, {
      duration: UNDO_MS,
      action: { label: "Annuler", onClick: () => stores.calc.getState().restore(removed) },
    });
  }

  return (
    <nav aria-label="Produits de la feuille" className="-mb-4">
      <ul className="flex items-stretch gap-2 overflow-x-auto rounded-3xl bg-card p-2">
        {sheet.produits.map((product, index) => {
          const { id, nom } = product;
          const name = nom.trim() === "" ? `Produit ${index + 1}` : nom.trim();
          const active = id === activeId;
          return (
            <li key={id} className={cn("flex shrink-0 items-center rounded-2xl border-2", active ? "border-primary bg-primary/5" : "border-transparent bg-muted")}>
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => stores.calc.getState().select(id)}
                className={cn("flex min-h-14 max-w-64 cursor-pointer items-center gap-3 rounded-2xl py-1 pr-4 pl-2 text-left", FOCUS_RING)}
              >
                <span
                  aria-hidden="true"
                  className={cn("grid size-9 shrink-0 place-items-center rounded-xl font-semibold tabular-nums", active ? "bg-primary text-primary-foreground" : "bg-card")}
                >
                  {index + 1}
                </span>
                <span className="grid min-w-0">
                  <span className="truncate font-semibold">{name}</span>
                  {priceOf(product) !== null && <span className="text-muted-foreground tabular-nums">{priceOf(product)}</span>}
                </span>
              </button>
              {sheet.produits.length > 1 && (
                <button
                  type="button"
                  aria-label={`Retirer ${name}`}
                  onClick={() => remove(id, name)}
                  className={cn("mr-1 grid size-11 cursor-pointer place-items-center rounded-full text-muted-foreground hover:text-foreground", FOCUS_RING)}
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </li>
          );
        })}
        <li className="shrink-0">
          <button
            type="button"
            onClick={add}
            className={cn("flex h-full min-h-14 cursor-pointer items-center gap-3 rounded-2xl py-1 pr-5 pl-2 font-semibold text-primary transition-colors hover:bg-primary/10", FOCUS_RING)}
          >
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Plus className="size-5" />
            </span>
            Ajouter un produit
          </button>
        </li>
      </ul>
    </nav>
  );
}
