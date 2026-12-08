import { formatAmount } from "@/core/amount";
import { EMPTY_CASH, estimateCash, type Cash } from "@/core/cash";
import type { Sheet } from "@/core/sheet";
import { useStores } from "@/data/storeContext";
import { AmountField } from "@/shared/form/AmountField";

const signed = (value: number): string => `${value > 0 ? "+" : value < 0 ? "−" : ""}${formatAmount(Math.abs(Math.round(value)))} F`;

const FIELDS: readonly { readonly key: keyof Cash; readonly label: string }[] = [
  { key: "owedStart", label: "Vos clients vous devaient, au début du mois" },
  { key: "owedEnd", label: "Vos clients vous doivent, à la fin du mois" },
  { key: "stockStart", label: "Valeur du stock au début du mois" },
  { key: "stockEnd", label: "Valeur du stock à la fin du mois" },
  { key: "wear", label: "Usure du matériel comptée dans vos charges" },
];

/** Bénéfice n'est pas argent en caisse (RG-24). Niveau 3. */
export function CashPanel({ sheet, profit }: { readonly sheet: Sheet; readonly profit: number }) {
  const stores = useStores();
  const values = sheet.caisse ?? EMPTY_CASH;
  const estimate = estimateCash(profit, values);
  const lines = [
    ["Résultat du mois", profit],
    ["Argent resté chez vos clients", -estimate.owedChange],
    ["Argent passé dans le stock", -estimate.stockChange],
    ["Usure du matériel (pas sortie de la caisse)", estimate.wear],
  ] as const;

  return (
    <section aria-label="Argent en caisse" className="grid gap-3">
      <h2 className="text-xl font-light">Argent en caisse</h2>
      <p className="text-muted-foreground">Gagner de l'argent ne veut pas dire l'avoir en caisse. Ce qui n'est pas rempli ne compte pas.</p>
      <div className="grid gap-4 rounded-3xl bg-card p-5">
        {FIELDS.map(({ key, label }) => (
          <AmountField
            key={`${sheet.id}-${key}`}
            id={`cash-${key}`}
            label={label}
            unit="F"
            example="0"
            value={values[key]}
            onChange={(value) => stores.calc.getState().setCaisse({ ...values, [key]: value })}
          />
        ))}
        <dl className="grid gap-2 border-t border-border pt-4">
          {lines.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="shrink-0 tabular-nums">{signed(value)}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-4 border-t border-border pt-2 font-semibold">
            <dt>En caisse ce mois, environ</dt>
            <dd className="shrink-0 tabular-nums">{signed(estimate.cash)}</dd>
          </div>
        </dl>
        <p className="text-muted-foreground">C'est une estimation simple, pas un tableau de trésorerie comptable.</p>
      </div>
    </section>
  );
}
