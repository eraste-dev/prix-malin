import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatAmount } from "@/core/amount";
import { PROJECTION_MONTHS, type Calcul } from "@/core/model";
import { projectCalcul } from "@/core/projection";
import { useStores } from "@/data/storeContext";
import { AmountField } from "@/shared/form/AmountField";
import { toastUndo } from "@/shared/lib/undo";
import { DisclosureToggle, Expand } from "@/shared/layout/Disclosure";
import { Segmented } from "@/shared/form/Segmented";

const MODES = [
  { value: "unites", label: "En ventes" },
  { value: "pourcent", label: "En % de mes ventes" },
] as const;

function signed(value: number): string {
  return `${value < 0 ? "−" : ""}${formatAmount(Math.abs(Math.round(value)))} F`;
}

interface ProjectionPanelProps {
  readonly calcul: Calcul;
  /** Prix affiché, dans la base HT ou TTC choisie. */
  readonly price: number;
}

/** Mes 12 prochains mois (docs/21, lot G3, RG-21) : ventes saisies à la main, en unités ou en % de mes ventes. Replié par défaut. */
export function ProjectionPanel({ calcul, price }: ProjectionPanelProps) {
  const stores = useStores();
  const [open, setOpen] = useState(false);
  const actions = stores.calc.getState();
  const projection = projectCalcul(calcul, price);
  const byPercent = calcul.projection.mode === "pourcent";

  return (
    <div className="grid gap-4">
      <DisclosureToggle
        expanded={open}
        collapsedLabel="Projeter mes 12 mois"
        expandedLabel="Masquer la projection"
        onToggle={() => setOpen((value) => !value)}
      />
      {open && (
        <Expand className="grid gap-6 rounded-2xl bg-muted/50 p-4">
          <p className="text-muted-foreground">
            Combien pensez-vous vendre chaque mois ? Saisissez des ventes, ou un pourcentage de vos ventes habituelles
            ({calcul.volume === null ? "à indiquer plus haut" : `${formatAmount(calcul.volume)} par mois`}).
          </p>
          <Segmented
            label="Saisie de la projection"
            value={calcul.projection.mode}
            options={MODES}
            onChange={actions.setProjectionMode}
          />
          <ul className="grid list-none gap-3 p-0">
            {calcul.projection.valeurs.map((value, index) => (
              <li key={index} className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3">
                <span className="text-muted-foreground tabular-nums">Mois {index + 1}</span>
                <AmountField
                  id={`projection-${index}`}
                  label={`Ventes du mois ${index + 1}`}
                  labelHidden
                  unit={byPercent ? "%" : "ventes"}
                  value={value}
                  onChange={(next) => actions.setProjectionValue(index, next ?? 0)}
                />
              </li>
            ))}
          </ul>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              const before = calcul.projection;
              actions.resetProjection();
              toastUndo("Ventes remises à l'identique", () => actions.restoreProjection(calcul.id, before));
            }}
            className="h-11 w-fit rounded-full px-4 text-base"
          >
            Même chose chaque mois
          </Button>
          {projection.ok ? (
            <div className="grid gap-4">
              <p data-testid="projection-summary">
                Sur {PROJECTION_MONTHS} mois : {formatAmount(Math.round(projection.data.totals.revenue))} F de ventes,
                résultat {signed(projection.data.totals.result)}.{" "}
                {projection.data.firstProfitableMonth === null
                  ? "Aucun mois ne dégage de bénéfice avec ces ventes."
                  : `Premier mois bénéficiaire : le mois ${projection.data.firstProfitableMonth}.`}
              </p>
              <ul className="grid list-none gap-1 p-0 text-base">
                {projection.data.months.map((month, index) => (
                  <li key={index} className="flex justify-between gap-4 tabular-nums" data-testid={`projection-month-${index + 1}`}>
                    <span>Mois {index + 1}</span>
                    <span className={month.result < 0 ? "font-semibold text-destructive" : "font-semibold"}>{signed(month.result)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p data-testid="projection-summary">Indiquez d'abord vos ventes par mois pour voir la projection.</p>
          )}
        </Expand>
      )}
    </div>
  );
}
