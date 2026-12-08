import { Bar, BarChart, Cell, LabelList, XAxis, YAxis } from "recharts";
import { ChartContainer, type ChartConfig } from "@/components/ui/chart";
import { formatAmount } from "@/core/amount";
import type { SheetAnalysis } from "@/shared/costs/sheet";

interface Point {
  readonly id: string;
  readonly name: string;
  readonly value: number;
  readonly color: string;
}

const MAX_PRODUCTS = 8;
const ROW_PX = 48;
const NAME_MAX = 16;
const CONFIG: ChartConfig = { value: { label: "Montant" } };

const money = (value: number): string => `${value < 0 ? "−" : ""}${formatAmount(Math.abs(Math.round(value)))} F`;
const short = (name: string): string => (name.length > NAME_MAX ? `${name.slice(0, NAME_MAX - 1)}…` : name);

/** Où part l'argent des ventes : ce qui entre, ce qui sort, ce qui reste. */
function moneyFlow({ revenue, contribution, charges, profit }: SheetAnalysis): Point[] {
  return [
    { id: "revenue", name: "Ventes", value: revenue, color: "var(--foreground)" },
    { id: "direct", name: "Coûts par vente", value: revenue - contribution, color: "var(--muted-foreground)" },
    { id: "charges", name: "Charges du mois", value: charges, color: "var(--primary)" },
    profit < 0
      ? { id: "profit", name: "Perte", value: -profit, color: "var(--destructive)" }
      : { id: "profit", name: "Bénéfice", value: profit, color: "var(--positive)" },
  ];
}

/** Les produits du plus rentable au moins rentable ; la queue est regroupée. */
function byContribution({ rows }: SheetAnalysis): Point[] {
  const sorted = [...rows].sort((a, b) => b.contribution - a.contribution);
  const head = sorted.length > MAX_PRODUCTS ? sorted.slice(0, MAX_PRODUCTS - 1) : sorted;
  const tail = sorted.slice(head.length);
  const points = head.map((row) => ({ id: row.id, name: row.nom.trim() || "Sans nom", value: row.contribution }));
  if (tail.length > 0) points.push({ id: "others", name: `Autres (${tail.length})`, value: tail.reduce((sum, row) => sum + row.contribution, 0) });
  return points.map((point) => ({ ...point, color: point.value < 0 ? "var(--destructive)" : "var(--positive)" }));
}

function Bars({ title, hint, points }: { readonly title: string; readonly hint: string; readonly points: readonly Point[] }) {
  return (
    <figure className="m-0 grid content-start gap-4 rounded-3xl bg-card p-6">
      <figcaption className="grid">
        <span className="text-lg font-semibold">{title}</span>
        <span className="text-muted-foreground">{hint}</span>
      </figcaption>
      <ChartContainer config={CONFIG} className="aspect-auto w-full text-sm" style={{ height: points.length * ROW_PX }} aria-hidden="true">
        <BarChart data={[...points]} layout="vertical" margin={{ left: 0, right: 112, top: 0, bottom: 0 }} accessibilityLayer={false}>
          <XAxis type="number" dataKey="value" hide />
          <YAxis type="category" dataKey="id" width={132} tickLine={false} axisLine={false} tickFormatter={(id: string) => short(points.find((point) => point.id === id)?.name ?? "")} />
          <Bar dataKey="value" radius={6} barSize={24} isAnimationActive={false}>
            {points.map((point) => (
              <Cell key={point.id} fill={point.color} />
            ))}
            <LabelList dataKey="value" position="right" offset={8} className="fill-foreground font-semibold tabular-nums" formatter={(value: unknown) => money(Number(value))} />
          </Bar>
        </BarChart>
      </ChartContainer>
      <ul className="sr-only">
        {points.map((point) => (
          <li key={point.id}>
            {point.name} : {money(point.value)}
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** Les graphiques de l'analyse. Chargé à part : Recharts ne pèse pas sur le démarrage. */
export default function SheetCharts({ analysis }: { readonly analysis: SheetAnalysis }) {
  const several = analysis.rows.length > 1;
  return (
    <div className="grid gap-4">
      <Bars title="Où part l'argent" hint="Sur un mois" points={moneyFlow(analysis)} />
      {several && <Bars title="Ce que chaque produit rapporte" hint="Par mois, avant les charges" points={byContribution(analysis)} />}
    </div>
  );
}
