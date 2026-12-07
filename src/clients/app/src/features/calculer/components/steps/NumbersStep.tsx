import { useState } from "react";
import { Card } from "@/components/ui/card";
import type { Activity } from "@/core/activity";
import type { Calcul } from "@/core/model";
import { useStores } from "@/data/storeContext";
import { AmountField } from "@/shared/form/AmountField";
import { HelpButton } from "@/shared/layout/HelpButton";
import { formatMoney } from "@/core/amount";
import { BEAT } from "@/shared/lib/motion";
import { STEP_TITLES, type StepStatus } from "@/features/calculer/lib/steps";
import { Step } from "@/features/calculer/components/Step";
import { DirectCostsSection } from "./DirectCostsSection";
import { FixedChargesSection } from "./FixedChargesSection";

interface NumbersStepProps {
  readonly status: StepStatus;
  readonly calcul: Calcul;
  readonly activity: Activity;
  readonly cost: number | null;
  readonly fixed: number | null;
  readonly sharedTotal: number;
}

/** Étape 2 : les trois questions — coûts directs, charges fixes du mois, ventes par mois. */
export function NumbersStep({ status, calcul, activity, cost, fixed, sharedTotal }: NumbersStepProps) {
  const actions = useStores().calc.getState();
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
      <Card className="gap-8 rounded-3xl border-0 p-8 shadow-none">
        <form aria-label="Vos trois questions" onSubmit={(event) => event.preventDefault()} className="grid gap-8">
          <DirectCostsSection calcul={calcul} activity={activity} cost={cost} focusId={focusId} onFocusId={setFocusId} />
          <FixedChargesSection
            calcul={calcul}
            fixed={fixed}
            sharedTotal={sharedTotal}
            focusId={focusId}
            onFocusId={setFocusId}
          />
          <div className="grid gap-4">
            <AmountField
              id="volume"
              label="Ventes par mois"
              hint="Combien de ventes faites-vous en un mois ? Soyez réaliste."
              example="2 000"
              beat={BEAT.field3}
              action={<HelpButton term="volume" />}
              value={calcul.volume}
              onChange={actions.setVolume}
            />
            {fixedPerUnit !== null && (
              <p className="flex justify-between gap-4 text-muted-foreground">
                <span>Part de charges par vente</span>
                <span data-testid="fixed-per-unit" className="font-semibold text-foreground tabular-nums">
                  {formatMoney(fixedPerUnit)} F
                </span>
              </p>
            )}
          </div>
        </form>
      </Card>
    </Step>
  );
}
