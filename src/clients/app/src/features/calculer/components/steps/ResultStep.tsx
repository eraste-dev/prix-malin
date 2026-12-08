import { Button } from "@/components/ui/button";
import type { Calcul, ResultMode } from "@/core/model";
import type { OutcomeResult } from "@/core/outcome";
import { useSettings, useStores } from "@/data/storeContext";
import { AmountField } from "@/shared/form/AmountField";
import { Segmented } from "@/shared/form/Segmented";
import { LockedHint } from "@/shared/layout/LockedHint";
import { TextAction } from "@/shared/layout/TextAction";
import { Tip } from "@/shared/layout/Tip";
import { BEAT } from "@/shared/lib/motion";
import { STEP_TITLES, type StepStatus } from "@/features/calculer/lib/steps";
import { ManagementPanel } from "@/features/calculer/components/ManagementPanel";
import { ProjectionPanel } from "@/features/calculer/components/ProjectionPanel";
import { ResultCard } from "@/features/calculer/components/ResultCard";
import { Step } from "@/features/calculer/components/Step";

const RESULT_MODES = [
  { value: "conseille", label: "Prix conseillé" },
  { value: "monPrix", label: "Mon prix" },
] as const;

interface ResultStepProps {
  readonly status: StepStatus;
  readonly unlocked: boolean;
  readonly calcul: Calcul;
  /** Le calcul reçu par le moteur (charges partagées comprises). */
  readonly effective: Calcul;
  readonly result: OutcomeResult | null;
  /** Message qui guide l'utilisateur quand aucun résultat n'est calculable. */
  readonly message: string;
  readonly onSave: () => void;
  readonly onShare: () => void;
}

/** Étape 3 : le prix, son verdict, l'enregistrement/partage et, selon le niveau, les outils de pilotage. */
export function ResultStep({ status, unlocked, calcul, effective, result, message, onSave, onShare }: ResultStepProps) {
  const stores = useStores();
  const actions = stores.calc.getState();
  const niveau = useSettings((state) => state.niveau);

  return (
    <Step
      stepKey="result"
      title={STEP_TITLES.result}
      status={status}
      beat={BEAT.footer}
      className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:self-start"
    >
      {!unlocked ? (
        <LockedHint>{message}</LockedHint>
      ) : (
        <>
          <Segmented
            label="Prix à afficher"
            value={calcul.modeResultat}
            options={RESULT_MODES}
            onChange={(mode: ResultMode) => actions.setModeResultat(mode)}
          />
          {calcul.modeResultat === "monPrix" && (
            <AmountField
              id="own-price"
              label="Votre prix actuel"
              hint="Le prix auquel vous vendez aujourd'hui."
              example="400"
              unit="FCFA"
              value={calcul.prixActuel}
              onChange={actions.setPrixActuel}
            />
          )}
          {result === null ? (
            <LockedHint>{message}</LockedHint>
          ) : (
            <>
              <Tip tipKey="result">
                Essayez une autre marge : changez-la dans « Votre marge et le marché » et regardez le prix bouger.
              </Tip>
              <ResultCard result={result} calcul={effective} />
              <div className="flex flex-wrap gap-2">
                <Button type="button" onClick={onSave} data-tour="save" className="h-12 rounded-full px-6 text-base">
                  Enregistrer
                </Button>
                <Button type="button" variant="outline" onClick={onShare} className="h-12 rounded-full px-6 text-base">
                  Partager
                </Button>
              </div>
              {niveau >= 2 ? (
                <>
                  <ManagementPanel calcul={effective} data={result.data} />
                  <ProjectionPanel calcul={effective} price={result.data.customerPrice} />
                </>
              ) : (
                <TextAction onClick={() => stores.settings.getState().setNiveau(2)}>
                  Plus d'outils : marges, remise, seuil…
                </TextAction>
              )}
            </>
          )}
        </>
      )}
    </Step>
  );
}
