import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/core/amount";
import { materialCostOf, type MaterialItem } from "@/core/model";
import { PURCHASE_UNITS } from "@/shared/lib/units";
import { LINES_ACTIONS, LinesTable } from "@/shared/form/LinesTable";
import { AmountField } from "@/shared/form/AmountField";
import { DecimalField } from "@/shared/form/DecimalField";
import { DisclosureToggle, Expand } from "@/shared/layout/Disclosure";
import { TextField } from "@/shared/form/TextField";

interface RawMaterialsProps {
  readonly materials: readonly MaterialItem[];
  /** Total des matières par unité produite. */
  readonly perUnit: number;
  readonly focusId: string | null;
  readonly onAdd: () => void;
  readonly onUpdate: (id: string, patch: Partial<Omit<MaterialItem, "id">>) => void;
  readonly onRemove: (id: string) => void;
}

/** Matières premières de « Je fabrique » : prix d'un achat ÷ unités qu'il permet de produire (RG-28). Repliées par défaut. */
export function RawMaterials({ materials, perUnit, focusId, onAdd, onUpdate, onRemove }: RawMaterialsProps) {
  const [open, setOpen] = useState(materials.length > 0);

  return (
    <div className="grid gap-4">
      <DisclosureToggle
        expanded={open}
        collapsedLabel="Ajouter mes matières premières"
        expandedLabel="Masquer les matières premières"
        onToggle={() => setOpen((value) => !value)}
      />
      {open && (
        <Expand className="grid gap-4">
          <p className="text-muted-foreground">
            Pour chaque matière : ce que vous payez pour un achat (un sac, un carton…) et combien de produits vous en tirez.
            Le coût d'une unité est calculé pour vous.
          </p>
          <LinesTable
            label="Matières premières"
            tip="Un sac à 25 000 F qui donne 500 bouteilles revient à 50 F la bouteille."
            columns={["Matière", "Prix d'achat", "Unité d'achat", "Unités produites", "Coût par unité"]}
            rows={materials.map((material, index) => {
              const rank = index + 1;
              return {
                key: material.id,
          name: material.label || `la matière ${rank}`,
          onRemove: () => onRemove(material.id),
                cells: [
                  <TextField id={`material-label-${material.id}`} label={`Nom de la matière ${rank}`} labelHidden placeholder="ex. Sucre" autoFocus={focusId === material.id} value={material.label} onChange={(label) => onUpdate(material.id, { label })} className="h-11 rounded-lg text-base md:text-base" />,
                  <AmountField id={`material-price-${material.id}`} label={`Prix d'achat de la matière ${rank}`} labelHidden example="25 000" unit="F" value={material.prix === 0 ? null : material.prix} onChange={(prix) => onUpdate(material.id, { prix: prix ?? 0 })} className="h-11 min-w-28 rounded-lg pr-8 text-base md:text-base" />,
                  <>
                    <TextField id={`material-unit-${material.id}`} label={`Unité d'achat de la matière ${rank}`} labelHidden placeholder="ex. sac" maxLength={20} list="purchase-units" value={material.unite} onChange={(unite) => onUpdate(material.id, { unite })} className="h-11 rounded-lg text-base md:text-base" />
                  </>,
                  <DecimalField id={`material-yield-${material.id}`} label={`Unités produites avec cet achat (matière ${rank})`} value={material.rendement} onChange={(rendement) => onUpdate(material.id, { rendement })} className="h-11 min-w-16 rounded-lg text-base md:text-base" />,
                  <span className="flex min-h-11 items-center font-semibold whitespace-nowrap tabular-nums">{formatMoney(materialCostOf(material))} F</span>,
                ],
                action: (
                  <Button type="button" variant="ghost" size="icon" aria-label={`Supprimer la matière ${rank}`} onClick={() => onRemove(material.id)} className="size-11 rounded-xl">
                <Trash2 className="size-5" aria-hidden="true" />
              </Button>
                ),
              };
            })}
          />
          <datalist id="purchase-units">
            {PURCHASE_UNITS.map((unit) => (
              <option key={unit} value={unit} />
            ))}
          </datalist>
          <div className={LINES_ACTIONS}>
            <Button type="button" variant="ghost" onClick={onAdd} className="h-11 w-fit rounded-md px-2 text-base font-normal text-muted-foreground hover:text-foreground">
              <Plus className="size-4" aria-hidden="true" />
              Ajouter une matière
            </Button>
          </div>
          {materials.length > 0 && (
            <p className="flex justify-between gap-4 font-semibold">
              <span>Matières par unité</span>
              <span data-testid="materials-per-unit" className="tabular-nums">
                {formatMoney(perUnit)} F
              </span>
            </p>
          )}
        </Expand>
      )}
    </div>
  );
}
