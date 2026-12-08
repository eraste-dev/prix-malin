import { formatAmount } from "@/core/amount";
import type { Sheet } from "@/core/sheet";
import { useSettings, useStores } from "@/data/storeContext";
import { BilanPanel } from "@/shared/costs/BilanPanel";
import { analyzeSheet, productInSheet } from "@/shared/costs/sheet";
import { SheetFigures } from "@/shared/costs/SheetFigures";
import { allocateShare, pinnedPercent } from "@/shared/costs/shared";
import { ShareList } from "@/shared/costs/ShareList";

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
    <section aria-label="Analyse de la feuille" className="grid gap-6">
      <h2 className="text-xl font-light">Analyse de la feuille</h2>
      <div className="grid gap-6 rounded-3xl bg-card p-6">
        <ul className="grid list-none gap-2 p-0">
          {analysis.rows.map((row) => (
            <li key={row.id} className="flex flex-wrap justify-between gap-x-4">
              <span className="min-w-0 break-words">{nameOf(row.nom)}</span>
              <span className="tabular-nums">
                {formatAmount(row.price)} F · apporte {formatAmount(Math.round(row.contribution))} F
              </span>
            </li>
          ))}
        </ul>
        <SheetFigures figures={analysis} />
        {analysis.incomplete > 0 && (
          <p className="text-muted-foreground">
            {analysis.incomplete === 1 ? "1 produit à compléter, non compté." : `${analysis.incomplete} produits à compléter, non comptés.`}
          </p>
        )}
      </div>
      {sheet.produits.length > 1 && analysis.charges > 0 && (
        <ShareList shares={sharesOf(sheet, analysis.charges)} onPercentChange={stores.calc.getState().setPercent} />
      )}
      {niveau >= 3 && (
        <BilanPanel products={sheet.produits.map((p) => ({ id: p.id, nom: p.nom, calcul: productInSheet(sheet, p) }))} />
      )}
    </section>
  );
}
