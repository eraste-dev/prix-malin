import { useState } from "react";
import { chargesTotalOf, directTotalOf } from "@/core/model";
import { usePrices } from "@/data/storeContext";
import { PageHeader } from "@/shared/layout/PageHeader";
import { ChangeActivityDialog } from "@/features/calculer/components/ChangeActivityDialog";
import { SaveSheet } from "@/features/calculer/components/SaveSheet";
import { ShareSheet } from "@/features/calculer/components/ShareSheet";
import { StepRail } from "@/features/calculer/components/StepRail";
import { AdjustStep } from "@/features/calculer/components/steps/AdjustStep";
import { NumbersStep } from "@/features/calculer/components/steps/NumbersStep";
import { ResultStep } from "@/features/calculer/components/steps/ResultStep";
import { TypeStep } from "@/features/calculer/components/steps/TypeStep";
import { buildSummary, defaultPriceName } from "@/features/calculer/lib/share";
import { computeStepStatuses, describeSteps, STEP_TITLES } from "@/features/calculer/lib/steps";
import { useActivity } from "@/features/calculer/lib/useActivity";
import { useEffectiveCalcul } from "@/features/calculer/lib/useEffectiveCalcul";
import { useSavePrice } from "@/features/calculer/lib/useSavePrice";

/** Écran Calculer : un stepper vertical fixe, de « Que vendez-vous ? » jusqu'au prix et à ses réglages. */
export function CalculerPage() {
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
  const summaries = describeSteps({
    activityLabel: activity.label,
    cost,
    fixed,
    volume: calcul.volume,
    price: "data" in baseline ? baseline.data.priceExclVat : null,
    marginPct: calcul.marge,
    feePct: calcul.frais,
  });

  return (
    <>
      <PageHeader>Calculer un prix</PageHeader>

      <div className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3">
        <StepRail titles={STEP_TITLES} statuses={statuses} summaries={summaries} />
        {/* Colonne réservée : le rail est en position fixe, hors du flux. */}
        <div aria-hidden="true" />
        {/* À partir de `lg` : deux zones côte à côte (docs/16 « Étendue », RSP-02) — saisies à gauche, résultat collé à droite. */}
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start lg:gap-x-8 lg:gap-y-12">
          <TypeStep status={statuses.type} calcul={calcul} activityId={activity.id} onActivityChange={requestChange} />
          <NumbersStep
            status={statuses.numbers}
            calcul={calcul}
            activity={activity}
            cost={cost}
            fixed={fixed}
            sharedTotal={sharedTotal}
          />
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
      </div>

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
