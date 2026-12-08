import { formatAmount } from "@/core/amount";

export interface Figures {
  readonly revenue: number;
  readonly contribution: number;
  readonly charges: number;
  readonly profit: number;
}

const money = (value: number): string => `${value < 0 ? "−" : ""}${formatAmount(Math.abs(Math.round(value)))} F`;

/** Les quatre chiffres du mois (RG-29), pour une feuille ou pour toutes. */
export function SheetFigures({ figures }: { readonly figures: Figures }) {
  const lines = [
    ["Chiffre d'affaires", figures.revenue],
    ["Après vos coûts par vente", figures.contribution],
    ["Charges du mois", figures.charges],
  ] as const;
  return (
    <dl className="grid gap-2">
      {lines.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="tabular-nums">{money(value)}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 border-t border-border pt-2 font-semibold">
        <dt>{figures.profit < 0 ? "Perte du mois" : "Bénéfice du mois"}</dt>
        <dd data-testid="sheet-profit" className="tabular-nums">
          {money(figures.profit)}
        </dd>
      </div>
    </dl>
  );
}
