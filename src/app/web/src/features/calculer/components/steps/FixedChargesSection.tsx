import type { Calcul } from "@/core/model";
import { sheetChargesOf, type Sheet } from "@/core/sheet";
import { useStores } from "@/data/storeContext";
import { chargePresetsFor, REMUNERATION_LABEL } from "@/shared/costs/charges";
import { ChargeLines } from "@/shared/costs/ChargeLines";
import { FieldHeader } from "@/shared/layout/Disclosure";
import { HelpButton } from "@/shared/layout/HelpButton";
import { removeWithUndo } from "@/shared/lib/undo";
import { RemunerationReminder } from "@/features/calculer/components/RemunerationReminder";

interface FixedChargesSectionProps {
  readonly calcul: Calcul;
  readonly sheet: Sheet;
  readonly focusId: string | null;
  readonly onFocusId: (id: string) => void;
}

/** Charges du mois de la feuille, partagées entre ses produits (ADR-0019). */
export function FixedChargesSection({ calcul, sheet, focusId, onFocusId }: FixedChargesSectionProps) {
  const actions = useStores().calc.getState();
  const { charges } = sheet;
  const hasRemuneration = charges.some((line) => line.label === REMUNERATION_LABEL);
  const showReminder = sheetChargesOf(sheet) > 0 && !calcul.remunerationRappelVu && !hasRemuneration;

  function removeCharge(id: string): void {
    removeWithUndo("Charge supprimée", charges, id, actions.removeCharge, (item, index) =>
      actions.restoreCharge(sheet.id, item, index),
    );
  }

  function togglePreset(label: string): void {
    // Décocher une charge chiffrée perdrait son montant : on propose de la reprendre.
    const existing = charges.find((line) => line.label === label);
    if (existing !== undefined && existing.amount > 0) {
      removeCharge(existing.id);
      return;
    }
    const id = actions.toggleCharge(label);
    if (id !== null) onFocusId(id);
  }

  /** « L'ajouter » : ajoute « Ma rémunération », curseur sur son montant. */
  function addRemuneration(): void {
    if (!hasRemuneration) togglePreset(REMUNERATION_LABEL);
    actions.dismissRemunerationReminder();
  }

  return (
    <>
      <div className="grid gap-4">
        <FieldHeader title="Charges fixes du mois" help={<HelpButton term="charges-fixes" />} />
        {sheet.produits.length > 1 && (
          <p className="text-muted-foreground">
            Communes aux {sheet.produits.length} produits de la feuille, partagées selon leurs ventes.
          </p>
        )}
        <ChargeLines
          onCreate={(item) => actions.restoreCharge(sheet.id, item, 0)}
          lines={charges}
          presets={chargePresetsFor(calcul.type)}
          total={charges.length === 0 ? null : sheetChargesOf(sheet)}
          focusId={focusId}
          onTogglePreset={togglePreset}
          onAddCustom={() => onFocusId(actions.addCharge({ label: "" }))}
          onUpdate={actions.updateCharge}
          onRemove={removeCharge}
        />
      </div>

      {showReminder && (
        <RemunerationReminder onAdd={addRemuneration} onDismiss={actions.dismissRemunerationReminder} />
      )}
    </>
  );
}
