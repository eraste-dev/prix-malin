import type { Ref } from "react";

export interface CardContent {
  readonly name: string;
  readonly price: string;
  /** « par bouteille » ; vide sans unité. */
  readonly unit: string;
  /** Coûts et marge : seulement pour soi, jamais par défaut. */
  readonly details: readonly (readonly [string, string])[];
}

/** La fiche prix telle qu'elle sera exportée (EXG-46). Toujours en clair. */
export function PriceCard({ content, withDetails, ref }: { readonly content: CardContent; readonly withDetails: boolean; readonly ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className="fiche grid w-80 gap-2 bg-card p-8 text-center text-card-foreground">
      <p className="text-xl break-words">{content.name}</p>
      <p className="text-5xl font-semibold tabular-nums">{content.price}</p>
      {content.unit !== "" && <p className="text-muted-foreground">{content.unit}</p>}
      {withDetails && (
        <dl className="mt-4 grid gap-1 border-t border-border pt-4 text-left">
          {content.details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="mt-4 text-sm text-muted-foreground">Calculé avec Prix Malin</p>
    </div>
  );
}
