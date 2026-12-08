import { lazy, Suspense } from "react";
import type { Sheet } from "@/core/sheet";
import { useSettings, useStores } from "@/data/storeContext";
import { BilanPanel } from "@/shared/costs/BilanPanel";
import { analyzeSheet, productInSheet } from "@/shared/costs/sheet";
import { allocateShare, pinnedPercent } from "@/shared/costs/shared";
import { ShareList } from "@/shared/costs/ShareList";
import { CashPanel } from "./CashPanel";
import { SheetKpis } from "./SheetKpis";

const SheetCharts = lazy(() => import("./SheetCharts"));

const nameOf = (nom: string): string => (nom.trim() === "" ? "Sans nom" : nom.trim());

/** La part de chaque produit dans les charges de la feuille, réglable en %. */
function sharesOf(sheet: Sheet, total: number) {
  const products = sheet.produits.map((p) => ({ id: p.id, nom: p.nom, volume: p.volume, percent: pinnedPercent(sheet.percents, p.id) }));
  return products
    .filter((product) => product.volume !== null || product.percent !== null)
    .map((product) => {
      const amount = allocateShare(total, product, products.filter((other) => other.id !== product.id)) ?? 0;
      return {
        id: product.id,
        name: nameOf(product.nom),
        volume: product.volume,
        pinnedPercent: product.percent,
        amount,
        percent: total > 0 ? Math.round((amount / total) * 1000) / 10 : 0,
      };
    });
}

/** L'analyse finale de la feuille ouverte (RG-29), sous la saisie des produits. */
export function SheetSummary({ sheet }: { readonly sheet: Sheet }) {
  const stores = useStores();
  const niveau = useSettings((state) => state.niveau);
  const analysis = analyzeSheet(sheet);
  if (analysis.rows.length === 0) return null;

  return (
    <section aria-label="Analyse de la feuille" className="grid min-w-0 gap-4 lg:col-start-1">
      <h2 className="text-xl font-light">Analyse de la feuille</h2>
      <SheetKpis analysis={analysis} />
      <Suspense fallback={<div className="h-72 rounded-3xl bg-card" />}>
        <SheetCharts analysis={analysis} />
      </Suspense>
      {analysis.incomplete > 0 && (
        <p className="text-muted-foreground">
          {analysis.incomplete === 1 ? "1 produit à compléter, non compté." : `${analysis.incomplete} produits à compléter, non comptés.`}
        </p>
      )}
      {sheet.produits.length > 1 && analysis.charges > 0 && (
        <ShareList shares={sharesOf(sheet, analysis.charges)} onPercentChange={stores.calc.getState().setPercent} />
      )}
      {niveau >= 3 && <CashPanel sheet={sheet} profit={analysis.profit} />}
      {niveau >= 3 && (
        <BilanPanel products={sheet.produits.map((p) => ({ id: p.id, nom: p.nom, calcul: productInSheet(sheet, p) }))} />
      )}
    </section>
  );
}
