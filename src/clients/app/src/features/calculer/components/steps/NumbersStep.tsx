import { useState } from "react";
import type { Activity } from "@/core/activity";
import type { Calcul } from "@/core/model";
import type { Sheet } from "@/core/sheet";
import { formatMoney } from "@/core/amount";
import { BEAT } from "@/shared/lib/motion";
import { STEP_TITLES, type StepStatus } from "@/features/calculer/lib/steps";
import { Step } from "@/features/calculer/components/Step";
import { Block } from "./Block";
import { DirectCostsSection } from "./DirectCostsSection";
import { FixedChargesSection } from "./FixedChargesSection";

interface NumbersStepProps {
  readonly status: StepStatus;
  readonly calcul: Calcul;
  readonly activity: Activity;
  readonly cost: number | null;
  readonly fixed: number | null;
  readonly sheet: Sheet;
}

/** Étape 2 : coûts directs et charges fixes du mois (les ventes sont à l'étape 1). */
export function NumbersStep({ status, calcul, activity, cost, fixed, sheet }: NumbersStepProps) {
  const [focusId, setFocusId] = useState<string | null>(null);
  const fixedPerUnit = fixed !== null && calcul.volume !== null ? fixed / calcul.volume : null;

  return (
    <Step
      stepKey="numbers"
      title={STEP_TITLES.numbers}
      status={status}
      beat={BEAT.field1}
      className="lg:col-start-1 lg:row-start-2"
    >
      <form aria-label="Vos trois questions" onSubmit={(event) => event.preventDefault()} className="grid gap-4">
        <DirectCostsSection calcul={calcul} activity={activity} cost={cost} focusId={focusId} onFocusId={setFocusId} />
        <Block>
          <FixedChargesSection calcul={calcul} sheet={sheet} focusId={focusId} onFocusId={setFocusId} />
          {fixedPerUnit !== null && (
            <p className="flex justify-between gap-4 text-muted-foreground">
              <span>Part de charges par vente</span>
              <span data-testid="fixed-per-unit" className="font-semibold text-foreground tabular-nums">
                {formatMoney(fixedPerUnit)} F
              </span>
            </p>
          )}
        </Block>
      </form>
    </Step>
  );
}
