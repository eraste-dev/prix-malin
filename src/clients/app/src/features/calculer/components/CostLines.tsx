import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/core/amount";
import type { CostLineItem } from "@/core/model";
import { LINES_ACTIONS, LinesTable } from "@/shared/form/LinesTable";
import { AmountField } from "@/shared/form/AmountField";
import { DecimalField } from "@/shared/form/DecimalField";
import { TextField } from "@/shared/form/TextField";

interface CostLinesProps {
  readonly lines: readonly CostLineItem[];
  readonly suggestions: readonly string[];
  /** Total par vente, ou `null` tant qu'aucune ligne n'existe. */
  readonly total: number | null;
  /** La ligne qu'on vient d'ajouter : son montant reçoit le curseur. */
  readonly focusId: string | null;
  readonly onAdd: (label?: string) => void;
  readonly onUpdate: (id: string, patch: Partial<Omit<CostLineItem, "id">>) => void;
  readonly onRemove: (id: string) => void;
}

/** Coût direct en détail : une ligne par dépense (quantité × prix), avec des suggestions à ajouter d'un appui (docs/15 E03). */
export function CostLines({ lines, suggestions, total, focusId, onAdd, onUpdate, onRemove }: CostLinesProps) {
  return (
    <div className="grid gap-4">
      <LinesTable
        label="Dépenses par unité"
        tip="Quantité × prix = total. Pour 3 sachets à 25 F, mettez 3 et 25."
        columns={["Dépense", "Quantité", "Prix unitaire", "Total"]}
        rows={lines.map((line, index) => {
          const rank = index + 1;
          return {
            key: line.id,
          name: `la ligne ${rank}`,
          onRemove: () => onRemove(line.id),
            cells: [
              <TextField id={`cost-label-${line.id}`} label={`Libellé de la ligne ${rank}`} labelHidden placeholder="ex. Matières premières" value={line.label} onChange={(label) => onUpdate(line.id, { label })} className="h-11 rounded-lg text-base md:text-base" />,
              <DecimalField id={`cost-qty-${line.id}`} label={`Quantité de la ligne ${rank}`} value={line.quantity} onChange={(quantity) => onUpdate(line.id, { quantity })} className="h-11 min-w-16 rounded-lg text-base md:text-base" />,
              <AmountField id={`cost-price-${line.id}`} label={`Prix unitaire de la ligne ${rank}`} labelHidden unit="F" autoFocus={focusId === line.id} placeholder="0" value={line.unitPrice === 0 ? null : line.unitPrice} onChange={(unitPrice) => onUpdate(line.id, { unitPrice: unitPrice ?? 0 })} className="h-11 min-w-24 rounded-lg pr-8 text-base md:text-base" />,
              <span data-testid={`cost-line-total-${rank}`} className="flex min-h-11 items-center font-semibold whitespace-nowrap tabular-nums">{formatMoney(line.quantity * line.unitPrice)} F</span>,
            ],
            action: (
              <Button type="button" variant="ghost" size="icon" aria-label={`Supprimer la ligne ${rank}`} onClick={() => onRemove(line.id)} className="size-11 rounded-xl">
                <Trash2 className="size-5" aria-hidden="true" />
              </Button>
            ),
          };
        })}
      />

      <div className={LINES_ACTIONS}>
        {suggestions.map((label) => (
          <Button
            key={label}
            type="button"
            variant="ghost"
            onClick={() => onAdd(label)}
            className="h-11 w-fit rounded-md px-2 text-base font-normal text-muted-foreground hover:text-foreground"
          >
            + {label}
          </Button>
        ))}
        <Button type="button" variant="ghost" onClick={() => onAdd()} className="h-11 w-fit rounded-md px-2 text-base font-normal text-muted-foreground hover:text-foreground">
          <Plus className="size-4" aria-hidden="true" />
          Ajouter une ligne
        </Button>
      </div>

      {total !== null && (
        <p className="flex justify-between gap-4 font-semibold">
          <span>Coût par vente</span>
          <span data-testid="cost-total" className="tabular-nums">
            {formatMoney(total)} F
          </span>
        </p>
      )}
    </div>
  );
}
