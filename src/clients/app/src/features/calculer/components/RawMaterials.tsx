import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatMoney } from "@/core/amount";
import { materialCostOf, type MaterialItem } from "@/core/model";
import { PURCHASE_UNITS } from "@/shared/lib/units";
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
          <ul className="grid list-none gap-0 divide-y divide-border rounded-2xl border border-border p-0 empty:border-0">
            {materials.map((material, index) => {
              const rank = index + 1;
              return (
                <li key={material.id} className="grid grid-cols-[minmax(0,1fr)] gap-4 p-4">
                  <div className="flex items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <TextField
                        id={`material-label-${material.id}`}
                        label={`Nom de la matière ${rank}`}
                        labelHidden
                        placeholder="ex. Sucre"
                        autoFocus={focusId === material.id}
                        value={material.label}
                        onChange={(label) => onUpdate(material.id, { label })}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Supprimer la matière ${rank}`}
                      onClick={() => onRemove(material.id)}
                      className="size-12 shrink-0 rounded-xl"
                    >
                      <Trash2 className="size-5" aria-hidden="true" />
                    </Button>
                  </div>
                  <AmountField
                    id={`material-price-${material.id}`}
                    label={`Prix d'achat de la matière ${rank}`}
                    labelHidden
                    example="25 000"
                    unit="FCFA"
                    value={material.prix === 0 ? null : material.prix}
                    onChange={(prix) => onUpdate(material.id, { prix: prix ?? 0 })}
                  />
                  <div className="grid gap-2">
                    <TextField
                      id={`material-unit-${material.id}`}
                      label={`Unité d'achat de la matière ${rank}`}
                      labelHidden
                      placeholder="ex. sac"
                      maxLength={20}
                      value={material.unite}
                      onChange={(unite) => onUpdate(material.id, { unite })}
                    />
                    <div className="flex flex-wrap gap-2">
                      {PURCHASE_UNITS.map((unit) => (
                        <Button
                          key={unit}
                          type="button"
                          variant="outline"
                          aria-pressed={material.unite === unit}
                          onClick={() => onUpdate(material.id, { unite: unit })}
                          className={cn(
                            "h-11 rounded-full px-4 text-base",
                            material.unite === unit && "border-foreground bg-foreground text-background hover:bg-foreground/90 hover:text-background",
                          )}
                        >
                          {unit}
                        </Button>
                      ))}
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <p className="text-sm text-muted-foreground">Combien d'unités vendues pour un achat ?</p>
                    <DecimalField
                      id={`material-yield-${material.id}`}
                      label={`Unités produites avec cet achat (matière ${rank})`}
                      value={material.rendement}
                      onChange={(rendement) => onUpdate(material.id, { rendement })}
                    />
                  </div>
                  <p className="flex justify-between gap-4 text-muted-foreground">
                    <span>Coût par unité</span>
                    <span className="font-semibold text-foreground tabular-nums">{formatMoney(materialCostOf(material))} F</span>
                  </p>
                </li>
              );
            })}
          </ul>
          <Button type="button" variant="outline" onClick={onAdd} className="h-11 w-fit rounded-full px-4 text-base">
            <Plus className="size-4" aria-hidden="true" />
            Ajouter une matière
          </Button>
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
