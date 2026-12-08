import { Plus } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Sheet } from "@/core/sheet";
import { useCalc, useStores } from "@/data/storeContext";
import { MonthOverview } from "@/features/mes-prix/components/MonthOverview";
import { SheetCard } from "@/features/mes-prix/components/SheetCard";
import { analyzeSheet } from "@/shared/costs/sheet";
import type { Figures } from "@/shared/costs/SheetFigures";
import { isStarted, sheetLabel } from "@/shared/costs/sheetLabel";
import { PageHeader } from "@/shared/layout/PageHeader";
import { UNDO_MS } from "@/shared/lib/undo";
import { HomeStall } from "@/shared/market/HomeStall";

/** Un nombre de feuilles à partir duquel une recherche devient utile (docs/15 E09). */
const SEARCH_THRESHOLD = 6;

function totalOf(sheets: readonly Sheet[]): Figures {
  return sheets.map(analyzeSheet).reduce<Figures>(
    (sum, one) => ({
      revenue: sum.revenue + one.revenue,
      contribution: sum.contribution + one.contribution,
      charges: sum.charges + one.charges,
      profit: sum.profit + one.profit,
    }),
    { revenue: 0, contribution: 0, charges: 0, profit: 0 },
  );
}

const lastChange = (sheet: Sheet): string => sheet.produits.map((p) => p.modifieLe).sort().at(-1) ?? "";

/** Mes feuilles : le total de toutes, puis chaque feuille avec ses produits (ADR-0019). */
export function MesPrixPage() {
  const stores = useStores();
  const navigate = useNavigate();
  const all = useCalc((state) => state.sheets);
  const sheets = all.filter(isStarted).sort((a, b) => lastChange(b).localeCompare(lastChange(a)));
  const counted = sheets.filter((sheet) => analyzeSheet(sheet).rows.length > 0);
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const visible = sheets.filter((sheet) =>
    [sheetLabel(sheet), ...sheet.produits.map((p) => p.nom)].some((text) => text.toLowerCase().includes(needle)),
  );

  function startNew(): void {
    stores.calc.getState().addSheet();
    void navigate("/calculer");
  }

  function remove(sheet: Sheet): void {
    const removed = stores.calc.getState().removeSheet(sheet.id);
    if (removed === null) return;
    toast(`« ${sheetLabel(sheet)} » supprimée`, {
      duration: UNDO_MS,
      action: { label: "Annuler", onClick: () => stores.calc.getState().restoreSheet(removed) },
    });
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <PageHeader>Mes feuilles</PageHeader>
        {sheets.length > 0 && (
          <Button type="button" onClick={startNew} className="h-12 rounded-full px-6 text-base">
            <Plus className="size-5" aria-hidden="true" />
            Nouvelle feuille
          </Button>
        )}
      </div>

      {sheets.length === 0 ? (
        <section aria-label="Aucune feuille" className="overflow-hidden rounded-3xl bg-muted">
          <HomeStall price={null} />
          <div className="grid justify-items-start gap-4 p-6">
            <p className="text-xl font-light">Aucune feuille pour l'instant</p>
            <p className="text-muted-foreground">Calculez un prix : il est enregistré tout seul et vous le retrouverez ici.</p>
            <Button asChild className="h-12 rounded-full px-6 text-base">
              <Link to="/calculer">Calculer mon premier prix</Link>
            </Button>
          </div>
        </section>
      ) : (
        <section aria-label="Feuilles" className="grid gap-6">
          {counted.length > 1 && <MonthOverview figures={totalOf(counted)} count={counted.length} />}
          {sheets.length >= SEARCH_THRESHOLD && (
            <Input type="search" aria-label="Rechercher une feuille" placeholder="Rechercher une feuille" value={query} onChange={(event) => setQuery(event.target.value)} className="h-12 max-w-md rounded-full px-5 text-base md:text-base" />
          )}
          {visible.length === 0 && <p className="text-muted-foreground">Aucune feuille ne correspond à « {query.trim()} ».</p>}
          <ul className="grid list-none gap-4 p-0 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((sheet, index) => {
              const featured = index === 0 && needle === "";
              return (
                <li key={sheet.id} className={featured ? "min-w-0 md:col-span-2 lg:col-span-3" : "min-w-0"}>
                  <SheetCard sheet={sheet} featured={featured} onOpen={() => stores.calc.getState().openSheet(sheet.id)} onRemove={() => remove(sheet)} />
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
