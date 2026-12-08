import { formatAmount } from "@/core/amount";
import type { Figures } from "@/shared/costs/SheetFigures";

const money = (value: number): string => `${value < 0 ? "−" : ""}${formatAmount(Math.abs(Math.round(value)))} F`;

/** Le bandeau du mois : toutes les feuilles réunies. */
export function MonthOverview({ figures, count }: { readonly figures: Figures; readonly count: number }) {
  const details = [
    ["Chiffre d'affaires", figures.revenue],
    ["Après vos coûts par vente", figures.contribution],
    ["Charges du mois", figures.charges],
  ] as const;
  return (
    <section aria-label="Total de toutes les feuilles" className="grid gap-8 rounded-3xl bg-foreground p-6 text-background lg:grid-cols-[1fr_1.4fr] lg:items-end lg:p-10">
      <div className="grid gap-2">
        <h2 className="text-lg">
          {figures.profit < 0 ? "Perte" : "Bénéfice"} par mois, sur {count} feuilles
        </h2>
        <p className="text-5xl font-light tabular-nums lg:text-6xl">{money(figures.profit)}</p>
      </div>
      <dl className="grid gap-4 sm:grid-cols-3">
        {details.map(([label, value]) => (
          <div key={label} className="grid content-between gap-1 border-t border-background/30 pt-3">
            <dt className="opacity-80">{label}</dt>
            <dd className="text-2xl tabular-nums">{money(value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
