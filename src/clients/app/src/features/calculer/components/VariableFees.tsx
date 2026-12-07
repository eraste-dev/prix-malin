import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/core/amount";
import type { VariableFeeItem } from "@/core/model";
import { AmountField } from "@/shared/form/AmountField";
import { DisclosureToggle, Expand } from "@/shared/layout/Disclosure";
import { Segmented } from "@/shared/form/Segmented";
import { TextField } from "@/shared/form/TextField";

const PERIODS = [
  { value: "vente", label: "Par vente" },
  { value: "mois", label: "Par mois" },
] as const;

interface VariableFeesProps {
  readonly fees: readonly VariableFeeItem[];
  /** Total par vente (les frais mensuels répartis sur le volume). */
  readonly perSale: number;
  readonly focusId: string | null;
  readonly onAdd: () => void;
  readonly onUpdate: (id: string, patch: Partial<Omit<VariableFeeItem, "id">>) => void;
  readonly onRemove: (id: string) => void;
}

/** Frais qui grandissent avec les ventes (transport, commissions, gaz…) : ajoutés au coût direct (RG-26). Repliés par défaut. */
export function VariableFees({ fees, perSale, focusId, onAdd, onUpdate, onRemove }: VariableFeesProps) {
  const [open, setOpen] = useState(fees.length > 0);

  return (
    <div className="grid gap-4">
      <DisclosureToggle
        expanded={open}
        collapsedLabel="Ajouter des frais par vente"
        expandedLabel="Masquer les frais par vente"
        onToggle={() => setOpen((value) => !value)}
      />
      {open && (
        <Expand className="grid gap-4">
          <p className="text-muted-foreground">
            Transport, commission, gaz… : ce qui dépend du nombre de ventes sans être dans vos achats. Par mois, le
            montant est réparti sur vos ventes.
          </p>
          <ul className="grid list-none gap-0 divide-y divide-border rounded-2xl border border-border p-0 empty:border-0">
            {fees.map((fee, index) => {
              const rank = index + 1;
              return (
                <li key={fee.id} className="grid grid-cols-[minmax(0,1fr)] gap-4 p-4">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <TextField
                        id={`fee-label-${fee.id}`}
                        label={`Nom du frais ${rank}`}
                        labelHidden
                        placeholder="ex. Transport"
                        autoFocus={focusId === fee.id}
                        value={fee.label}
                        onChange={(label) => onUpdate(fee.id, { label })}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Supprimer le frais ${rank}`}
                      onClick={() => onRemove(fee.id)}
                      className="size-12 shrink-0 rounded-xl"
                    >
                      <Trash2 className="size-5" aria-hidden="true" />
                    </Button>
                  </div>
                  <AmountField
                    id={`fee-amount-${fee.id}`}
                    label={`Montant du frais ${rank}`}
                    labelHidden
                    unit="FCFA"
                    value={fee.montant === 0 ? null : fee.montant}
                    onChange={(montant) => onUpdate(fee.id, { montant: montant ?? 0 })}
                  />
                  <Segmented
                    label={`Périodicité du frais ${rank}`}
                    value={fee.par}
                    options={PERIODS}
                    onChange={(par) => onUpdate(fee.id, { par })}
                  />
                </li>
              );
            })}
          </ul>
          <Button type="button" variant="outline" onClick={onAdd} className="h-11 w-fit rounded-full px-4 text-base">
            <Plus className="size-4" aria-hidden="true" />
            Ajouter un frais
          </Button>
          {fees.length > 0 && (
            <p className="flex justify-between gap-4 font-semibold">
              <span>Frais par vente</span>
              <span data-testid="fees-per-sale" className="tabular-nums">
                {formatMoney(perSale)} F
              </span>
            </p>
          )}
        </Expand>
      )}
    </div>
  );
}
