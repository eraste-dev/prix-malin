import { ArrowRight, CircleCheck, CircleDashed, MoreHorizontal, Trash2, TriangleAlert, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { formatAmount } from "@/core/amount";
import { computeOutcome } from "@/core/outcome";
import type { Sheet } from "@/core/sheet";
import { cn } from "@/lib/utils";
import { analyzeSheet, productInSheet, type SheetAnalysis } from "@/shared/costs/sheet";
import { sheetLabel } from "@/shared/costs/sheetLabel";
import { formatDay } from "@/shared/lib/dateLabel";

const SHOWN_PRODUCTS = 3;

interface Status {
  readonly label: string;
  readonly Icon: LucideIcon;
  readonly tone: string;
}

/** L'état se lit par un mot et une icône, jamais par la couleur seule. */
function statusOf(analysis: SheetAnalysis): Status {
  if (analysis.rows.length === 0) return { label: "À compléter", Icon: CircleDashed, tone: "text-muted-foreground" };
  return analysis.profit < 0
    ? { label: "À perte", Icon: TriangleAlert, tone: "text-primary" }
    : { label: "Rentable", Icon: CircleCheck, tone: "text-positive" };
}

function priceOf(sheet: Sheet, product: Sheet["produits"][number]): string | null {
  const outcome = computeOutcome({ ...productInSheet(sheet, product), modeResultat: "conseille" });
  return "data" in outcome ? `${formatAmount(outcome.data.customerPrice)} F` : null;
}

interface SheetCardProps {
  readonly sheet: Sheet;
  /** La feuille modifiée en dernier, présentée en grand. */
  readonly featured?: boolean;
  readonly onOpen: () => void;
  readonly onRemove: () => void;
}

export function SheetCard({ sheet, featured = false, onOpen, onRemove }: SheetCardProps) {
  const name = sheetLabel(sheet);
  const analysis = analyzeSheet(sheet);
  const { label, Icon, tone } = statusOf(analysis);
  const updated = sheet.produits.map((p) => p.modifieLe).sort().at(-1) ?? "";
  const hidden = sheet.produits.length - SHOWN_PRODUCTS;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col gap-5 rounded-3xl bg-card p-6 transition-shadow hover:shadow-lg",
        featured && "lg:grid lg:grid-cols-2 lg:gap-12 lg:p-10",
      )}
    >
      <header className="flex flex-col items-start gap-3">
        <div className="flex w-full items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1 font-medium">
            <Icon className={cn("size-4 shrink-0", tone)} aria-hidden="true" />
            {label}
          </p>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon" aria-label={`Actions pour ${name}`} className="relative z-[2] -mr-2 size-11 shrink-0 rounded-full">
                <MoreHorizontal className="size-5" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onRemove}>
                <Trash2 className="size-4" aria-hidden="true" />
                Supprimer
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <h2 className={cn("max-w-full text-2xl leading-tight font-light break-words", featured && "lg:text-5xl")}>
          <Link
            to="/calculer"
            onClick={onOpen}
            className="rounded-md outline-offset-4 after:absolute after:inset-0 after:z-[1] after:rounded-3xl focus-visible:outline-3 focus-visible:outline-ring"
          >
            {name}
          </Link>
        </h2>
        <p className="text-muted-foreground">
          {sheet.produits.length === 1 ? "1 produit" : `${sheet.produits.length} produits`} · {formatDay(updated)}
        </p>
      </header>

      <div className="flex flex-1 flex-col justify-between gap-5">
        <ul className="grid list-none p-0">
          {sheet.produits.slice(0, SHOWN_PRODUCTS).map((product, index) => {
            const price = priceOf(sheet, product);
            return (
              <li key={product.id} className="flex items-baseline justify-between gap-4 border-b border-border py-3">
                <span className="min-w-0 truncate">{product.nom.trim() || `Produit ${index + 1}`}</span>
                <span className={cn("shrink-0 tabular-nums", price === null ? "text-muted-foreground" : "text-xl")}>{price ?? "—"}</span>
              </li>
            );
          })}
          {hidden > 0 && <li className="py-3 text-muted-foreground">et {hidden === 1 ? "1 autre produit" : `${hidden} autres produits`}</li>}
        </ul>

        <div className="flex items-end justify-between gap-4">
          {analysis.rows.length === 0 ? (
            <p className="text-muted-foreground">Ajoutez les coûts, les charges et les ventes pour voir le résultat.</p>
          ) : (
            <p className="grid">
              <span className="text-muted-foreground">{analysis.profit < 0 ? "Perte par mois" : "Bénéfice par mois"}</span>
              <span data-testid="sheet-profit" className="text-3xl tabular-nums">
                {formatAmount(Math.abs(Math.round(analysis.profit)))} F
              </span>
            </p>
          )}
          <ArrowRight className="size-6 shrink-0 text-primary transition-transform group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden="true" />
        </div>
      </div>
    </article>
  );
}
