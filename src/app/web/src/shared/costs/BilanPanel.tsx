import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { removeWithUndo } from "@/shared/lib/undo";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatAmount } from "@/core/amount";
import { currentMonth, planOf, varianceOf, type Bilan, type PlannedProduct } from "@/data/stores/bilans";
import { useBilans, useStores } from "@/data/storeContext";
import { AmountField } from "@/shared/form/AmountField";

const signed = (value: number): string => `${value > 0 ? "+" : value < 0 ? "−" : ""}${formatAmount(Math.abs(Math.round(value)))} F`;

const CAUSES = [
  { key: "volumeEffect", label: "Ventes" },
  { key: "priceEffect", label: "Prix pratiqué" },
  { key: "costEffect", label: "Coût d'achat" },
  { key: "fixedEffect", label: "Charges du mois" },
] as const;

function BilanLine({ bilan, onRemove }: { readonly bilan: Bilan; readonly onRemove: () => void }) {
  const variance = varianceOf(bilan);
  if (variance === null) return null;
  return (
    <li data-testid="bilan-line" className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-2xl bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 break-words font-medium">
          {bilan.nom === "" ? "Sans nom" : bilan.nom} · {bilan.mois}
        </p>
        <Button type="button" variant="ghost" size="icon" className="size-11 shrink-0" aria-label={`Supprimer le bilan ${bilan.mois}`} onClick={onRemove}>
          <Trash2 aria-hidden />
        </Button>
      </div>
      <p>
        Prévu {signed(variance.plannedResult)} · Réel {signed(variance.actualResult)}
      </p>
      <p data-testid="bilan-gap" className="font-medium">
        Écart {signed(variance.gap)}
      </p>
      <ul className="grid list-none gap-1 text-muted-foreground">
        {CAUSES.map(({ key, label }) => (
          <li key={key} className="flex justify-between gap-3">
            <span>{label}</span>
            <span className="tabular-nums">{signed(variance[key])}</span>
          </li>
        ))}
      </ul>
    </li>
  );
}

/** Bilan du mois (RG-22) : ce qui s'est vraiment passé face au prévu, et pourquoi l'écart. Niveau 3. */
export function BilanPanel({ products }: { readonly products: readonly PlannedProduct[] }) {
  const stores = useStores();
  const bilans = useBilans((state) => state.bilans);
  const eligible = products.filter((price) => planOf(price) !== null);
  const [priceId, setPriceId] = useState("");
  const [mois, setMois] = useState(currentMonth());
  const [volume, setVolume] = useState<number | null>(null);
  const [prix, setPrix] = useState<number | null>(null);
  const [cout, setCout] = useState<number | null>(null);
  const [charges, setCharges] = useState<number | null>(null);

  const selected = eligible.find((price) => price.id === priceId) ?? eligible[0];
  const plan = selected === undefined ? null : planOf(selected);
  const ready = selected !== undefined && volume !== null && prix !== null && cout !== null && charges !== null && /^\d{4}-\d{2}$/.test(mois);

  function save(): void {
    if (!ready || selected === undefined) return;
    const done = stores.bilans.getState().record(selected, mois, { volume, priceExclVat: prix, unitCost: cout, fixedCosts: charges });
    toast(done === null ? "Bilan non enregistré : vérifiez les chiffres" : "Bilan enregistré");
  }

  return (
    <section aria-label="Bilan du mois" className="grid gap-3">
      <h2 className="text-xl font-light">Bilan du mois</h2>
      <p className="text-muted-foreground">
        Une fois par mois, notez ce qui s'est vraiment passé. Prix Malin le range à côté de ce que vous aviez prévu et
        vous dit d'où vient l'écart.
      </p>

      {eligible.length === 0 ? (
        <p className="rounded-3xl bg-card p-5 text-muted-foreground">
          Indiquez les ventes par mois d'un produit : son prix servira de prévu.
        </p>
      ) : (
        <div className="grid gap-4 rounded-3xl bg-card p-5">
          <ToggleGroup
            type="single"
            aria-label="Produit"
            value={selected?.id ?? ""}
            onValueChange={(next) => next !== "" && setPriceId(next)}
            variant="outline"
            spacing={2}
            className="flex-wrap"
          >
            {eligible.map((price) => (
              <ToggleGroupItem
                key={price.id}
                value={price.id}
                className="h-11 rounded-full px-5 text-base data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
              >
                {price.nom === "" ? "Sans nom" : price.nom}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <div className="grid gap-2">
            <Label htmlFor="bilan-mois">Mois</Label>
            <Input id="bilan-mois" type="month" value={mois} onChange={(event) => setMois(event.target.value)} className="h-12 rounded-xl text-base md:text-base" />
          </div>
          <AmountField id="bilan-volume" label="Ventes réelles du mois" unit="unités" example={plan === null ? "" : String(plan.volume)} value={volume} onChange={setVolume} />
          <AmountField id="bilan-prix-reel" label="Prix réellement pratiqué (HT)" unit="F" example={plan === null ? "" : formatAmount(plan.priceExclVat)} value={prix} onChange={setPrix} />
          <AmountField id="bilan-cout" label="Coût réel par unité" unit="F" example={plan === null ? "" : formatAmount(plan.unitCost)} value={cout} onChange={setCout} />
          <AmountField id="bilan-charges" label="Charges réelles du mois" unit="F" example={plan === null ? "" : formatAmount(plan.fixedCosts)} value={charges} onChange={setCharges} />
          <Button type="button" disabled={!ready} onClick={save} className="h-12 rounded-full px-6 text-base">
            Enregistrer le bilan
          </Button>
        </div>
      )}

      {bilans.length > 0 && (
        <ul data-testid="bilans" className="grid list-none gap-3">
          {[...bilans].reverse().map((bilan) => (
            <BilanLine key={bilan.id} bilan={bilan} onRemove={() => {
              const { remove, restore } = stores.bilans.getState();
              removeWithUndo("Bilan supprimé", bilans, bilan.id, remove, restore);
            }} />
          ))}
        </ul>
      )}
    </section>
  );
}
