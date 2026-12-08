import type { ActivityId } from "@/core/activity";
import type { Calcul } from "@/core/model";
import { useStores } from "@/data/storeContext";
import { AmountField } from "@/shared/form/AmountField";
import { HelpButton } from "@/shared/layout/HelpButton";
import { TextField } from "@/shared/form/TextField";
import { BEAT } from "@/shared/lib/motion";
import { STEP_TITLES, type StepStatus } from "@/features/calculer/lib/steps";
import { ActivityChoice } from "@/features/calculer/components/ActivityChoice";
import { Step } from "@/features/calculer/components/Step";

interface TypeStepProps {
  readonly status: StepStatus;
  readonly calcul: Calcul;
  readonly activityId: ActivityId;
  readonly onActivityChange: (id: ActivityId) => void;
}

/** Étape 1 : « Que vendez-vous ? » — type d'activité, nom, unité et ventes par mois. */
export function TypeStep({ status, calcul, activityId, onActivityChange }: TypeStepProps) {
  const actions = useStores().calc.getState();
  return (
    <Step
      stepKey="type"
      title={STEP_TITLES.type}
      status={status}
      beat={BEAT.title}
      className="lg:col-start-1 lg:row-start-1"
    >
      <ActivityChoice value={activityId} onChange={onActivityChange} />
      <div className="grid gap-4 sm:grid-cols-3 sm:items-end">
        <TextField
          id="nom"
          label="Nom (facultatif)"
          placeholder="ex. Jus de bissap"
          value={calcul.nom}
          onChange={actions.setNom}
        />
        <TextField
          id="unite"
          label="Vendu par"
          placeholder="ex. bouteille"
          maxLength={40}
          value={calcul.unite}
          onChange={actions.setUnite}
        />
          <AmountField
            id="volume"
            label="Ventes par mois"
            hint="Combien de ventes faites-vous en un mois ? Soyez réaliste."
            example="2 000"
            beat={BEAT.field1}
            action={<HelpButton term="volume" />}
            value={calcul.volume}
            onChange={actions.setVolume}
          />
      </div>
    </Step>
  );
}
