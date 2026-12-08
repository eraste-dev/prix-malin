import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { computeOutcome } from "@/core/outcome";
import { useActivityCharges, useCalc, usePrices, useStores } from "@/data/storeContext";
import { sharedTotalOf } from "@/data/stores/index";
import { cn } from "@/lib/utils";
import { pinnedPercent, withSharedCharges } from "@/shared/costs/shared";

const UNDO_MS = 6000;
const FOCUS_RING = "outline-offset-2 focus-visible:outline-3 focus-visible:outline-ring";

/** Les produits en cours de saisie : passer de l'un à l'autre, en ajouter, en retirer (DESIGN.md « Barre de produits »). */
export function ProductBar() {
  const stores = useStores();
  const drafts = useCalc((state) => state.drafts);
  const activeId = useCalc((state) => state.calcul.id);
  const sharedTotal = useActivityCharges((state) => sharedTotalOf(state.charges));
  const percents = useActivityCharges((state) => state.percents);
  const prices = usePrices((state) => state.prices);

  function priceOf({ calcul, linkedPriceId }: (typeof drafts)[number]): string {
    const others = prices
      .filter((price) => price.id !== linkedPriceId)
      .map((price) => ({ volume: price.calcul.volume, percent: pinnedPercent(percents, price.id) }));
    const effective = withSharedCharges(calcul, sharedTotal, others, pinnedPercent(percents, linkedPriceId));
    const outcome = computeOutcome({ ...effective, modeResultat: "conseille" });
    return "data" in outcome ? `${outcome.data.customerPrice.toLocaleString("fr-FR")} F` : "à compléter";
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
    <nav aria-label="Produits en cours" className="-mb-4">
      <ul className="flex gap-2 overflow-x-auto p-1">
        {drafts.map((draft, index) => {
          const { id, nom } = draft.calcul;
          const name = nom.trim() === "" ? `Produit ${index + 1}` : nom.trim();
          const active = id === activeId;
          return (
            <li key={id} className={cn("flex shrink-0 items-center rounded-2xl", active ? "bg-foreground text-background" : "bg-card")}>
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => stores.calc.getState().select(id)}
                className={cn("grid min-h-14 max-w-52 cursor-pointer content-center rounded-2xl px-4 text-left", FOCUS_RING)}
              >
                <span className="truncate font-medium">{name}</span>
                <span className="text-base tabular-nums opacity-70">{priceOf(draft)}</span>
              </button>
              {drafts.length > 1 && (
                <button
                  type="button"
                  aria-label={`Retirer ${name}`}
                  onClick={() => remove(id, name)}
                  className={cn("grid size-11 cursor-pointer place-items-center rounded-full opacity-70 hover:opacity-100", FOCUS_RING)}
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
            onClick={() => stores.calc.getState().add()}
            className={cn("flex min-h-14 cursor-pointer items-center gap-2 rounded-2xl border border-dashed border-muted-foreground/50 px-4 font-medium hover:bg-card", FOCUS_RING)}
          >
            <Plus className="size-5" aria-hidden="true" />
            Ajouter un produit
          </button>
        </li>
      </ul>
    </nav>
  );
}
