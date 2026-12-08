import { Link } from "react-router";
import type { Calcul } from "@/core/model";
import { useStores } from "@/data/storeContext";
import { chargePresetsFor, REMUNERATION_LABEL } from "@/shared/costs/charges";
import { ChargeLines } from "@/shared/costs/ChargeLines";
import { AmountField } from "@/shared/form/AmountField";
import { DisclosureToggle, Expand, FieldHeader } from "@/shared/layout/Disclosure";
import { removeWithUndo } from "@/shared/lib/undo";
import { HelpButton } from "@/shared/layout/HelpButton";
import { TextAction } from "@/shared/layout/TextAction";
import { formatAmount } from "@/core/amount";
import { BEAT } from "@/shared/lib/motion";
import { RemunerationReminder } from "@/features/calculer/components/RemunerationReminder";

interface FixedChargesSectionProps {
  readonly calcul: Calcul;
  readonly fixed: number | null;
  readonly sharedTotal: number;
  readonly focusId: string | null;
  readonly onFocusId: (id: string) => void;
}

/** Charges fixes du mois : saisies pour ce produit, ou part des charges partagées de « Mon activité » (E10). */
export function FixedChargesSection({ calcul, fixed, sharedTotal, focusId, onFocusId }: FixedChargesSectionProps) {
  const actions = useStores().calc.getState();
  const { chargesFixes } = calcul;
  const help = <HelpButton term="charges-fixes" />;
  const sharedMode = sharedTotal > 0 && chargesFixes.source === "activite";
  const hasRemuneration = chargesFixes.lignes.some((line) => line.label === REMUNERATION_LABEL);
  const showReminder =
    fixed !== null && !calcul.remunerationRappelVu && !hasRemuneration && chargesFixes.source === "propre";

  function removeCharge(id: string): void {
    removeWithUndo("Charge supprimée", chargesFixes.lignes, id, actions.removeChargeLine, (item, index) =>
      actions.restoreLine(calcul.id, { kind: "charge", item }, index),
    );
  }

  function togglePreset(label: string): void {
    // Décocher une charge chiffrée perdrait son montant : on propose de la reprendre.
    const existing = chargesFixes.lignes.find((line) => line.label === label);
    if (existing !== undefined && existing.amount > 0) {
      removeCharge(existing.id);
      return;
    }
    const id = actions.toggleChargePreset(label);
    if (id !== null) onFocusId(id);
  }

  /** « L'ajouter » : passe en détail et ajoute « Ma rémunération », curseur sur son montant. */
  function addRemuneration(): void {
    actions.setChargesMode("detail");
    if (!hasRemuneration) togglePreset(REMUNERATION_LABEL);
    actions.dismissRemunerationReminder();
  }

  return (
    <>
      {sharedMode ? (
        <div className="grid gap-4">
          <p className="text-base font-semibold">Charges fixes du mois</p>
          <p className="flex flex-wrap justify-between gap-x-4 gap-y-1">
            <span>Votre part des charges partagées</span>
            {calcul.volume === null ? (
              <span className="text-muted-foreground">Indiquez vos ventes par mois</span>
            ) : (
              <span data-testid="shared-share" className="font-semibold tabular-nums">
                {formatAmount(fixed ?? 0)} F par mois
              </span>
            )}
          </p>
          <div className="flex flex-wrap gap-x-6">
            <Link
              to="/activite"
              className="inline-flex min-h-11 w-fit items-center rounded-md text-muted-foreground underline underline-offset-4 outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring"
            >
              Modifier mes charges partagées
            </Link>
            <TextAction onClick={() => actions.setChargesSource("propre")}>Saisir mes propres charges</TextAction>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {chargesFixes.mode === "total" ? (
            <AmountField
              id="fixed"
              label="Charges fixes du mois"
              hint="Loyer, électricité, transport… et votre salaire."
              example="220 000"
              unit="FCFA"
              beat={BEAT.field2}
              action={help}
              value={chargesFixes.total}
              onChange={actions.setChargesTotal}
            />
          ) : (
            <Expand className="grid gap-4">
              <FieldHeader title="Charges fixes du mois" help={help} />
              <ChargeLines
                lines={chargesFixes.lignes}
                presets={chargePresetsFor(calcul.type)}
                total={fixed}
                focusId={focusId}
                onTogglePreset={togglePreset}
                onAddCustom={() => onFocusId(actions.addChargeLine({ label: "" }))}
                onUpdate={actions.updateChargeLine}
                onRemove={removeCharge}
              />
            </Expand>
          )}
          <DisclosureToggle
            expanded={chargesFixes.mode === "detail"}
            collapsedLabel="Détailler mes charges"
            expandedLabel="Revenir au total des charges"
            onToggle={() => actions.setChargesMode(chargesFixes.mode === "total" ? "detail" : "total")}
          />
          {sharedTotal > 0 && (
            <TextAction onClick={() => actions.setChargesSource("activite")}>Utiliser mes charges partagées</TextAction>
          )}
        </div>
      )}

      {showReminder && (
        <RemunerationReminder onAdd={addRemuneration} onDismiss={actions.dismissRemunerationReminder} />
      )}
    </>
  );
}
