import { Fragment, useState } from "react";
import { chargesTotalOf, directTotalOf } from "@/core/model";
import { usePrices } from "@/data/storeContext";
import { useIsDesktop } from "@/shared/lib/useMediaQuery";
import { PriceBar } from "@/features/calculer/components/PriceBar";
import { PageHeader } from "@/shared/layout/PageHeader";
import { ChangeActivityDialog } from "@/features/calculer/components/ChangeActivityDialog";
import { CalculerHero } from "@/features/calculer/components/CalculerHero";
import { ProductBar } from "@/features/calculer/components/ProductBar";
import { SaveSheet } from "@/features/calculer/components/SaveSheet";
import { ShareSheet } from "@/features/calculer/components/ShareSheet";
import { AdjustStep } from "@/features/calculer/components/steps/AdjustStep";
import { NumbersStep } from "@/features/calculer/components/steps/NumbersStep";
import { ResultStep } from "@/features/calculer/components/steps/ResultStep";
import { TypeStep } from "@/features/calculer/components/steps/TypeStep";
import { buildSummary, defaultPriceName } from "@/features/calculer/lib/share";
import { computeStepStatuses } from "@/features/calculer/lib/steps";
import { useActivity } from "@/features/calculer/lib/useActivity";
import { useEffectiveCalcul } from "@/features/calculer/lib/useEffectiveCalcul";
import { useSavePrice } from "@/features/calculer/lib/useSavePrice";

/** Écran Calculer : les produits en cartes, puis la saisie du produit choisi et son prix. */
export function CalculerPage({ hero = false }: { readonly hero?: boolean }) {
  const { calcul, linkedPriceId, sharedTotal, effective, outcome, baseline } = useEffectiveCalcul();
  const { activity, pending, requestChange, confirmChange, cancelChange } = useActivity();
  const canUpdate = usePrices((state) => state.prices.some((price) => price.id === linkedPriceId));
  const [saveOpen, setSaveOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const cost = directTotalOf(effective);
  const fixed = chargesTotalOf(effective);
  const result = "data" in outcome ? outcome : null;
  // Les étapes se débloquent quand un prix est calculable, quel que soit le mode affiché.
  const unlocked = "data" in baseline;
  const message = "message" in outcome ? outcome.message : "";
  const { savePrice, updatePrice } = useSavePrice(effective, result, linkedPriceId);

  const statuses = computeStepStatuses({ hasCost: cost !== null, hasResult: unlocked });

  // Avec le hero, la page est de bord à bord : elle pose elle-même ses marges. L'exemple guidé garde le titre simple.
  const Body = hero ? "div" : Fragment;
  const bodyProps = hero
    ? { className: "mx-auto grid w-full max-w-[2000px] grid-cols-[minmax(0,1fr)] gap-12 px-5 pt-8 pb-52 md:px-8 lg:px-12 lg:pb-16" }
    : {};

  const isDesktop = useIsDesktop();

  return (
    <>
      {hero ? <CalculerHero /> : <PageHeader>Calculer un prix</PageHeader>}

      <Body {...bodyProps}>
      <ProductBar />

      {/* `key` : le détail repart à neuf pour chaque produit, sans texte en cours resté du précédent. */}
      <div key={calcul.id} className="grid gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:items-start lg:gap-x-8">
        <TypeStep status={statuses.type} calcul={calcul} activityId={activity.id} onActivityChange={requestChange} />
        <NumbersStep status={statuses.numbers} calcul={calcul} activity={activity} cost={cost} fixed={fixed} sharedTotal={sharedTotal} />
        <ResultStep
          status={statuses.result}
          unlocked={unlocked}
          calcul={calcul}
          effective={effective}
          result={result}
          message={message}
          onSave={() => setSaveOpen(true)}
          onShare={() => setShareOpen(true)}
        />
        <AdjustStep status={statuses.adjust} unlocked={unlocked} />
      </div>
      </Body>

      {hero && !isDesktop && result !== null && (
        <PriceBar label={calcul.modeResultat === "monPrix" ? "Votre prix" : "Prix conseillé"} price={result.data.customerPrice} />
      )}

      <ChangeActivityDialog pending={pending} onConfirm={confirmChange} onCancel={cancelChange} />
      <SaveSheet
        open={saveOpen}
        onOpenChange={setSaveOpen}
        defaultName={defaultPriceName(calcul, activity.label)}
        canUpdate={canUpdate}
        onSave={savePrice}
        onUpdate={updatePrice}
      />
      {result !== null && (
        <ShareSheet
          open={shareOpen}
          onOpenChange={setShareOpen}
          summary={buildSummary(effective, result)}
          title={calcul.nom.trim() === "" ? "Mon prix" : calcul.nom.trim()}
        />
      )}
    </>
  );
}
