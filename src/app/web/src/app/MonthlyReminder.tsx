import { CalendarClock } from "lucide-react";
import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import { Button } from "@/components/ui/button";
import { currentMonth } from "@/data/stores/bilans";
import { useCalc, useSettings, useStores } from "@/data/storeContext";
import { isStarted } from "@/shared/costs/sheetLabel";

/** Les écrans où le rappel ne coupe pas une saisie. */
const PAGES = ["/", "/prix"];

/**
 * Au changement de mois, propose de revoir ses prix. Affiché dans l'app seulement : sans serveur, aucune
 * notification ne peut être programmée de façon fiable.
 */
export function MonthlyReminder() {
  const stores = useStores();
  const { pathname } = useLocation();
  const hasSheets = useCalc((state) => state.sheets.some(isStarted));
  const enabled = useSettings((state) => state.rappel);
  const seen = useSettings((state) => state.moisVu);
  const month = currentMonth();

  // Le premier mois d'usage ne rappelle rien : on le note seulement.
  useEffect(() => {
    if (seen === "" && hasSheets) stores.settings.getState().markMonth(month);
  }, [seen, hasSheets, month, stores]);

  if (!enabled || !hasSheets || seen === "" || seen >= month || !PAGES.includes(pathname)) return null;
  const done = (): void => stores.settings.getState().markMonth(month);

  return (
    <aside aria-label="Rappel du mois" className="flex flex-wrap items-center gap-3 rounded-3xl bg-card p-5">
      <CalendarClock className="size-6 shrink-0 text-primary" aria-hidden="true" />
      <p className="min-w-0 flex-1 basis-60">
        <span className="block font-semibold">Nouveau mois : vos prix sont-ils toujours bons ?</span>
        <span className="text-muted-foreground">Vérifiez vos coûts d'achat et vos charges.</span>
      </p>
      <Button asChild className="h-11 rounded-full px-5 text-base">
        <Link to="/prix" onClick={done}>
          Revoir mes feuilles
        </Link>
      </Button>
      <Button type="button" variant="ghost" className="h-11 rounded-full px-5 text-base" onClick={done}>
        Plus tard
      </Button>
    </aside>
  );
}
