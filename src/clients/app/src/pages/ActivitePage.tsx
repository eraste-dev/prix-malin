import { useState } from "react";
import { ChargeLines } from "../components/ChargeLines";
import { PageHeader } from "../components/PageHeader";
import { ShareList, type ProductShare } from "../components/ShareList";
import { allocateShare, pinnedPercent } from "../lib/shared";
import { useActivityCharges, usePrices, useStores } from "../lib/storeContext";
import { sharedTotalOf } from "../lib/stores";

/** Mon activité (E10) : les charges du mois saisies une seule fois, réparties entre les produits au prorata des ventes. */
export function ActivitePage() {
  const stores = useStores();
  const charges = useActivityCharges((state) => state.charges);
  const prices = usePrices((state) => state.prices);
  const [focusId, setFocusId] = useState<string | null>(null);
  const actions = stores.activity.getState();
  const total = sharedTotalOf(charges);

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
          const id = actions.toggleCharge(label);
          if (id !== null) setFocusId(id);
        }}
        onAddCustom={() => setFocusId(actions.addCharge({ label: "" }))}
        onUpdate={actions.updateCharge}
        onRemove={actions.removeCharge}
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
    </>
  );
}
