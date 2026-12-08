import { LockedHint } from "@/shared/layout/LockedHint";
import { BEAT } from "@/shared/lib/motion";
import { STEP_TITLES, type StepStatus } from "@/features/calculer/lib/steps";
import { AdjustPanel } from "@/features/calculer/components/AdjustPanel";
import { Step } from "@/features/calculer/components/Step";

interface AdjustStepProps {
  readonly status: StepStatus;
  readonly unlocked: boolean;
}

/** Étape 4 : marge, frais de paiement, arrondi et TVA — disponibles dès qu'un prix est calculable. */
export function AdjustStep({ status, unlocked }: AdjustStepProps) {
  return (
    <Step
      stepKey="adjust"
      title={STEP_TITLES.adjust}
      status={status}
      beat={BEAT.footer}
      className="lg:col-start-1 lg:row-start-3"
    >
      {unlocked ? (
        <AdjustPanel />
      ) : (
        <LockedHint announce={false}>Marge et frais de paiement : disponibles avec votre prix.</LockedHint>
      )}
    </Step>
  );
}
