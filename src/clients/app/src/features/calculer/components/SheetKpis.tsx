import { TrendingDown, TrendingUp } from "lucide-react";
import { formatAmount, formatPercent } from "@/core/amount";
import { cn } from "@/lib/utils";
import type { SheetAnalysis } from "@/shared/costs/sheet";

const money = (value: number): string => `${value < 0 ? "−" : ""}${formatAmount(Math.abs(Math.round(value)))} F`;

function Kpi({ label, value, hint }: { readonly label: string; readonly value: string; readonly hint: string }) {
  return (
    <div className="grid content-start gap-1 rounded-3xl bg-card p-6">
      <p className="text-muted-foreground">{label}</p>
      <p className="text-3xl font-semibold break-words tabular-nums">{value}</p>
      <p className="text-muted-foreground">{hint}</p>
    </div>
  );
}

/** Les chiffres clés de la feuille (RG-29) : le résultat d'abord, puis ce qui l'explique. */
export function SheetKpis({ analysis }: { readonly analysis: SheetAnalysis }) {
  const { revenue, profit, charges, breakEven } = analysis;
  const loss = profit < 0;
  const margin = revenue > 0 ? Math.round((profit / revenue) * 1000) / 10 : 0;
  const Trend = loss ? TrendingDown : TrendingUp;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="grid content-start gap-1 rounded-3xl bg-card p-6">
        <p className="flex items-center gap-2 text-muted-foreground">
          <Trend className={cn("size-5", loss ? "text-destructive" : "text-positive")} aria-hidden="true" />
          {loss ? "Perte du mois" : "Bénéfice du mois"}
        </p>
        <p className={cn("text-4xl font-semibold break-words tabular-nums", loss ? "text-destructive" : "text-positive")}>{money(profit)}</p>
        <p className="text-muted-foreground">{loss ? "Les ventes ne couvrent pas tout" : "Une fois tout payé"}</p>
      </div>
      <Kpi label="Chiffre d'affaires" value={money(revenue)} hint="Ventes d'un mois, hors TVA" />
      <Kpi label="Marge nette" value={`${margin < 0 ? "−" : ""}${formatPercent(Math.abs(margin))} %`} hint={loss ? "Perdus sur 100 F vendus" : "Gardés sur 100 F vendus"} />
      <Kpi
        label="Seuil à atteindre"
        value={breakEven === null ? "—" : money(breakEven)}
        hint={
          breakEven === null
            ? charges > 0
              ? "Chaque vente coûte plus qu'elle ne rapporte"
              : "Aucune charge du mois saisie"
            : revenue >= breakEven
              ? "Charges couvertes"
              : `Il manque ${money(breakEven - revenue)} de ventes`
        }
      />
    </div>
  );
}
