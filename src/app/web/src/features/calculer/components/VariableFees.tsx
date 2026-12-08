import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/core/amount";
import type { VariableFeeItem } from "@/core/model";
import { ADD_BUTTON } from "@/shared/form/AddMenu";
import { LinesTable } from "@/shared/form/LinesTable";
import { useBlankLine } from "@/shared/form/useBlankLine";
import { AmountField } from "@/shared/form/AmountField";
import { FieldHeader } from "@/shared/layout/Disclosure";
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
  readonly onCreate: (line: VariableFeeItem) => void;
}

/** Frais qui grandissent avec les ventes (transport, commissions, gaz…) : ajoutés au coût direct (RG-26). */
export function VariableFees({ fees, perSale, focusId, onAdd, onUpdate, onRemove, onCreate }: VariableFeesProps) {
  const table = useBlankLine<VariableFeeItem>(fees, { label: "", montant: 0, par: "vente" }, onCreate, onUpdate);

  return (
    <div className="grid gap-4">
      <FieldHeader title="Frais par vente" />
      <p className="text-muted-foreground">
        Livraison au client, commission… : ce qu'une vente vous coûte en plus du produit. Par mois, le
        montant est réparti sur vos ventes.
      </p>
      <LinesTable
        label="Frais par vente"
        tip="« Par mois » : le montant est partagé entre vos ventes du mois."
        columns={["Frais", "Montant", "Périodicité"]}
        rows={table.shown.map((fee, index) => {
          const rank = index + 1;
          return {
            key: fee.id,
            cells: [
              <TextField id={`fee-label-${fee.id}`} label={`Nom du frais ${rank}`} labelHidden placeholder="ex. Livraison au client" autoFocus={focusId === fee.id} value={fee.label} onChange={(label) => table.update(fee.id, { label })} className="h-11 rounded-lg text-base md:text-base" />,
              <AmountField id={`fee-amount-${fee.id}`} label={`Montant du frais ${rank}`} labelHidden unit="F" placeholder="0" value={fee.montant === 0 ? null : fee.montant} onChange={(montant) => table.update(fee.id, { montant: montant ?? 0 })} className="h-11 min-w-24 rounded-lg pr-8 text-base md:text-base" />,
              <Segmented label={`Périodicité du frais ${rank}`} value={fee.par} options={PERIODS} onChange={(par) => table.update(fee.id, { par })} />,
            ],
            action: table.isEmpty ? undefined : (
              <Button type="button" variant="ghost" size="icon" aria-label={`Supprimer le frais ${rank}`} onClick={() => onRemove(fee.id)} className="size-11 rounded-xl">
            <Trash2 className="size-5" aria-hidden="true" />
          </Button>
            ),
          };
        })}
      />
      <Button
        type="button"
        variant="outline"
        onClick={() => {
          table.keepBlank();
          onAdd();
        }}
        className={ADD_BUTTON}
      >
        <Plus className="size-4" aria-hidden="true" />
        Ajouter un frais
      </Button>
      {fees.length > 0 && (
        <p className="flex justify-between gap-4 font-semibold">
          <span>Total des frais par vente</span>
          <span data-testid="fees-per-sale" className="tabular-nums">
            {formatMoney(perSale)} F
          </span>
        </p>
      )}
    </div>
  );
}
