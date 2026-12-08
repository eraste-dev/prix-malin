import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/core/amount";
import { CHARGE_PRESETS } from "./charges";
import type { ChargeLineItem } from "@/core/model";
import { AddMenu } from "@/shared/form/AddMenu";
import { LinesTable } from "@/shared/form/LinesTable";
import { useBlankLine } from "@/shared/form/useBlankLine";
import { AmountField } from "@/shared/form/AmountField";
import { TextField } from "@/shared/form/TextField";

interface ChargeLinesProps {
  readonly lines: readonly ChargeLineItem[];
  /** Charges proposées dans le menu (selon l'activité) ; les charges courantes par défaut. */
  readonly presets?: readonly string[];
  /** Total du mois, ou `null` tant qu'aucune charge n'est cochée. */
  readonly total: number | null;
  /** La ligne qu'on vient d'ajouter : son montant reçoit le curseur. */
  readonly focusId: string | null;
  readonly onTogglePreset: (label: string) => void;
  readonly onAddCustom: () => void;
  readonly onUpdate: (id: string, patch: Partial<Omit<ChargeLineItem, "id">>) => void;
  readonly onRemove: (id: string) => void;
  readonly onCreate: (line: ChargeLineItem) => void;
}

/** Charges du mois en détail : un menu « Ajouter une charge », un montant par charge, « Ma rémunération » en tête (docs/15 E04). */
export function ChargeLines({
  lines,
  presets = CHARGE_PRESETS,
  total,
  focusId,
  onTogglePreset,
  onAddCustom,
  onUpdate,
  onRemove,
  onCreate,
}: ChargeLinesProps) {
  const table = useBlankLine<ChargeLineItem>(lines, { label: "", amount: 0 }, onCreate, onUpdate);
  const isPreset = (label: string): boolean => presets.includes(label);
  let customRank = 0;
  const available = presets.filter((label) => !lines.some((line) => line.label === label));

  return (
    <div className="grid gap-4">
      <LinesTable
        label="Charges du mois"
        tip="Comptez votre salaire : sinon vous travaillez gratuitement."
        columns={["Charge", "Montant par mois"]}
        rows={table.shown.map((line) => {
          const custom = !isPreset(line.label);
          if (custom) customRank += 1;
          const rank = customRank;
          return {
            key: line.id,
            cells: [
              custom ? (
                <TextField id={`charge-label-${line.id}`} label={`Nom de la charge ${rank}`} labelHidden placeholder="ex. Assurance" autoFocus={focusId === line.id} value={line.label} onChange={(label) => table.update(line.id, { label })} className="h-11 rounded-lg text-base md:text-base" />
              ) : (
                <span className="flex min-h-11 items-center font-medium">{line.label}</span>
              ),
              <AmountField id={`charge-amount-${line.id}`} label={`Montant : ${line.label === "" ? `charge ${rank}` : line.label}`} labelHidden unit="F" autoFocus={!custom && focusId === line.id} placeholder="0" value={line.amount === 0 ? null : line.amount} onChange={(amount) => table.update(line.id, { amount: amount ?? 0 })} className="h-11 min-w-28 rounded-lg pr-8 text-base md:text-base" />,
            ],
            action: table.isEmpty ? undefined : (
              <Button type="button" variant="ghost" size="icon" aria-label={custom ? `Supprimer la charge ${rank}` : `Supprimer ${line.label}`} onClick={() => onRemove(line.id)} className="size-11 rounded-xl">
                <Trash2 className="size-5" aria-hidden="true" />
              </Button>
            ),
          };
        })}
      />

      <AddMenu
        label="Ajouter une charge"
        options={available}
        otherLabel="Autre charge"
        onPick={onTogglePreset}
        onOther={() => {
          table.keepBlank();
          onAddCustom();
        }}
      />

      {total !== null && (
        <p className="flex justify-between gap-4 font-semibold">
          <span>Charges du mois</span>
          <span data-testid="charges-total" className="tabular-nums">
            {formatMoney(total)} F
          </span>
        </p>
      )}
    </div>
  );
}
