import { Check, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/core/amount";
import { CHARGE_PRESETS, REMUNERATION_LABEL } from "./charges";
import type { ChargeLineItem } from "@/core/model";
import { LINES_ACTIONS, LinesTable } from "@/shared/form/LinesTable";
import { AmountField } from "@/shared/form/AmountField";
import { TextField } from "@/shared/form/TextField";

interface ChargeLinesProps {
  readonly lines: readonly ChargeLineItem[];
  /** Pastilles proposées (selon l'activité) ; les charges courantes par défaut. */
  readonly presets?: readonly string[];
  /** Total du mois, ou `null` tant qu'aucune charge n'est cochée. */
  readonly total: number | null;
  /** La ligne qu'on vient d'ajouter : son montant reçoit le curseur. */
  readonly focusId: string | null;
  readonly onTogglePreset: (label: string) => void;
  readonly onAddCustom: () => void;
  readonly onUpdate: (id: string, patch: Partial<Omit<ChargeLineItem, "id">>) => void;
  readonly onRemove: (id: string) => void;
}

/** Charges du mois en détail : pastilles à cocher, un montant par charge cochée, « Ma rémunération » en tête (docs/15 E04). */
export function ChargeLines({
  lines,
  presets = CHARGE_PRESETS,
  total,
  focusId,
  onTogglePreset,
  onAddCustom,
  onUpdate,
  onRemove,
}: ChargeLinesProps) {
  const isPreset = (label: string): boolean => presets.includes(label);
  let customRank = 0;

  return (
    <div className="grid gap-4">
      <LinesTable
        label="Charges du mois"
        tip="Comptez votre salaire : sinon vous travaillez gratuitement."
        columns={["Charge", "Montant par mois"]}
        rows={lines.map((line) => {
          const custom = !isPreset(line.label);
          if (custom) customRank += 1;
          const rank = customRank;
          const name = line.label === "" ? `charge ${rank}` : line.label;
          return {
            key: line.id,
          name: name,
          onRemove: () => onRemove(line.id),
            cells: [
              custom ? (
                <TextField id={`charge-label-${line.id}`} label={`Nom de la charge ${rank}`} labelHidden placeholder="ex. Assurance" autoFocus={focusId === line.id} value={line.label} onChange={(label) => onUpdate(line.id, { label })} className="h-11 rounded-lg text-base md:text-base" />
              ) : (
                <span className="flex min-h-11 items-center font-medium">{line.label}</span>
              ),
              <AmountField id={`charge-amount-${line.id}`} label={`Montant : ${name}`} labelHidden unit="F" autoFocus={!custom && focusId === line.id} placeholder="0" value={line.amount === 0 ? null : line.amount} onChange={(amount) => onUpdate(line.id, { amount: amount ?? 0 })} className="h-11 min-w-28 rounded-lg pr-8 text-base md:text-base" />,
            ],
            action: custom ? (
              <Button type="button" variant="ghost" size="icon" aria-label={`Supprimer la charge ${rank}`} onClick={() => onRemove(line.id)} className="size-11 rounded-xl">
                <Trash2 className="size-5" aria-hidden="true" />
              </Button>
            ) : undefined,
          };
        })}
      />

      <div className={LINES_ACTIONS}>
        {presets.map((label) => {
          const pressed = lines.some((line) => line.label === label);
          return (
            <Button
              key={label}
              type="button"
              variant="ghost"
              aria-pressed={pressed}
              onClick={() => onTogglePreset(label)}
              className={cn(
                "h-11 rounded-md px-2 text-base font-normal text-muted-foreground hover:text-foreground",
                label === REMUNERATION_LABEL && !pressed && "text-primary",
                pressed && "font-semibold text-foreground",
              )}
            >
              {pressed && <Check className="size-4" aria-hidden="true" />}
              {label}
            </Button>
          );
        })}
        <Button type="button" variant="ghost" onClick={onAddCustom} className="h-11 w-fit rounded-md px-2 text-base font-normal text-muted-foreground hover:text-foreground">
          <Plus className="size-4" aria-hidden="true" />
          Autre charge
        </Button>
      </div>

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
