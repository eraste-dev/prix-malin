import { useState } from "react";
import { BilanPanel } from "@/features/activite/components/BilanPanel";
import { removeWithUndo } from "@/shared/lib/undo";
import { ChargeLines } from "@/shared/costs/ChargeLines";
import { PageHeader } from "@/shared/layout/PageHeader";
import { ShareList, type ProductShare } from "@/features/activite/components/ShareList";
import { formatAmount, formatPercent } from "@/core/amount";
import { portfolioOf } from "@/features/activite/lib/portfolio";
import { allocateShare, pinnedPercent } from "@/shared/costs/shared";
import { useActivityCharges, usePrices, useSettings, useStores } from "@/data/storeContext";
import { sharedTotalOf } from "@/data/stores/index";

/** Mon activité (E10) : les charges du mois saisies une seule fois, réparties entre les produits au prorata des ventes. */
export function ActivitePage() {
  const stores = useStores();
  const charges = useActivityCharges((state) => state.charges);
  const prices = usePrices((state) => state.prices);
  const [focusId, setFocusId] = useState<string | null>(null);
  const actions = stores.activity.getState();
  const total = sharedTotalOf(charges);
  const niveau = useSettings((state) => state.niveau);
  const portfolio = portfolioOf(prices);

  const percents = useActivityCharges((state) => state.percents);

  // Un produit entre dans la répartition s'il a des ventes ou si sa part est fixée à la main.
  const products = prices.flatMap((price) => {
    const percent = pinnedPercent(percents, price.id);
    return price.calcul.volume === null && percent === null
      ? []
      : [{ id: price.id, nom: price.nom, volume: price.calcul.volume, percent }];
  });

  const shares: readonly ProductShare[] = products.map((product) => {
    const others = products.filter((other) => other.id !== product.id);
    const amount = allocateShare(total, product, others) ?? 0;
    return {
      id: product.id,
      name: product.nom === "" ? "Sans nom" : product.nom,
      volume: product.volume,
      pinnedPercent: product.percent,
      amount,
      percent: total > 0 ? Math.round((amount / total) * 1000) / 10 : 0,
    };
  });

  return (
    <>
      <PageHeader>Mon activité</PageHeader>

      <p className="text-lg">
        Saisissez vos charges du mois une seule fois : chaque produit en porte une part, selon ses ventes. Dans
        Calculer, touchez « Utiliser mes charges partagées ».
      </p>

      <ChargeLines
        lines={charges}
        total={charges.length === 0 ? null : total}
        focusId={focusId}
        onTogglePreset={(label) => {
          const existing = charges.find((line) => line.label === label);
          if (existing !== undefined && existing.amount > 0) {
            removeWithUndo("Charge supprimée", charges, existing.id, actions.removeCharge, actions.restoreCharge);
            return;
          }
          const id = actions.toggleCharge(label);
          if (id !== null) setFocusId(id);
        }}
        onAddCustom={() => setFocusId(actions.addCharge({ label: "" }))}
        onUpdate={actions.updateCharge}
        onRemove={(id) => removeWithUndo("Charge supprimée", charges, id, actions.removeCharge, actions.restoreCharge)}
      />

      {total > 0 && (
        <section aria-label="Répartition" className="grid gap-3">
          <h2 className="text-xl font-light">Répartition</h2>
          {products.length > 0 ? (
            <ShareList shares={shares} onPercentChange={actions.setPercent} />
          ) : (
            <p className="rounded-3xl bg-card p-5 text-muted-foreground">
              {prices.length === 0
                ? "Votre premier produit portera toutes ces charges."
                : "Indiquez les ventes par mois de vos produits pour voir la part de chacun."}
            </p>
          )}
        </section>
      )}

      {niveau >= 2 && portfolio.rows.length > 0 && (
        <section aria-label="Qui paie mes charges ?" className="grid gap-3">
          <h2 className="text-xl font-light">Qui paie mes charges ?</h2>
          <p className="text-muted-foreground">
            Ce que chaque produit rapporte par mois avant vos charges fixes. Le produit en tête est celui qui paie le
            plus votre loyer et vos frais.
          </p>
          <ul data-testid="portfolio" className="grid list-none gap-2 rounded-3xl bg-card p-5">
            {portfolio.rows.map((row) => (
              <li key={row.id} className="flex justify-between gap-4">
                <span className="min-w-0 break-words">{row.nom === "" ? "Sans nom" : row.nom}</span>
                <span className="shrink-0 tabular-nums">
                  {formatAmount(Math.round(row.monthlyContribution))} F · {Math.round(row.share * 100)} %
                </span>
              </li>
            ))}
          </ul>
          {portfolio.weightedMargin !== null && (
            <p data-testid="portfolio-margin">
              En moyenne, sur 100 F de ventes, il vous reste {formatPercent(Math.round(portfolio.weightedMargin * 1000) / 10)} F avant
              vos charges fixes.
            </p>
          )}
        </section>
      )}
      {niveau >= 3 && <BilanPanel />}
    </>
  );
}
