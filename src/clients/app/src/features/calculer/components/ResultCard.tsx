import { Card } from "@/components/ui/card";
import { formatAmount, formatBreakEven } from "@/core/amount";
import { compositionOf } from "@/features/calculer/lib/composition";
import type { Calcul } from "@/core/model";
import { RESULT_BEAT } from "@/shared/lib/motion";
import type { OutcomeResult } from "@/core/outcome";
import { describeCompetitor } from "@/core/verdict";
import { CompositionGauge } from "./CompositionGauge";
import { HelpButton } from "@/shared/layout/HelpButton";
import { PriceTag } from "@/shared/display/PriceTag";
import { Reveal } from "@/shared/layout/Reveal";
import { Verdict } from "@/shared/display/Verdict";
import { WhyPrice } from "./WhyPrice";

interface ResultCardProps {
  readonly result: OutcomeResult;
  readonly calcul: Calcul;
}

/** Carte du prix : intitulé, prix, indicateurs, verdict, concurrent, composition, puis le détail du « pourquoi ». */
export function ResultCard({ result, calcul }: ResultCardProps) {
  const { data, mode, verdict, recommended, competitor } = result;
  const own = mode === "monPrix";
  const vat = calcul.tva.actif;
  const showComposition = data.margin > 0;

  return (
    <Reveal
      as={Card}
      variant="emphasis"
      beat={0}
      aria-label={own ? "Analyse de votre prix actuel" : "Prix conseillé"}
      role="region"
      className="gap-8 rounded-3xl border-0 bg-card p-8 shadow-none"
    >
      <div className="grid gap-4">
        <PriceTag amount={data.customerPrice}>
          <Reveal as="p" beat={RESULT_BEAT.caption} className="text-base text-muted-foreground">
            {own ? "Votre prix actuel" : "Votre prix conseillé"}
          </Reveal>
          <Reveal
            as="p"
            beat={RESULT_BEAT.price}
            data-testid="price"
            data-tour="price"
            className="flex flex-wrap items-baseline gap-x-2 text-5xl font-light tabular-nums"
          >
            <span className="whitespace-nowrap">{formatAmount(data.customerPrice)}</span>{" "}
            <span className="text-base font-medium text-muted-foreground">F CFA{vat ? ` ${calcul.tva.base}` : ""}</span>
          </Reveal>
        </PriceTag>
        {vat && (
          <p data-testid="price-other" className="text-muted-foreground">
            {calcul.tva.base === "HT"
              ? `Prix TTC : ${formatAmount(data.priceInclVat)} F`
              : `Prix HT : ${formatAmount(data.priceExclVat)} F`}
          </p>
        )}
        {own && recommended !== null && (
          <p data-testid="recommended" className="text-muted-foreground">
            Prix conseillé : {formatAmount(recommended.customerPrice)} F
          </p>
        )}
        <dl className="grid gap-1 [&_dd]:tabular-nums [&_dt]:text-muted-foreground">
          <Reveal beat={RESULT_BEAT.firstRow} className="flex justify-between gap-4">
            <dt className="flex items-center gap-1">
              Coût de revient
              <HelpButton term="cout-de-revient" />
            </dt>
            <dd data-testid="full-cost">{formatAmount(data.fullCost)} F</dd>
          </Reveal>
          <Reveal beat={RESULT_BEAT.secondRow} className="flex justify-between gap-4">
            <dt className="flex items-center gap-1">
              Ventes minimum par mois
              <HelpButton term="seuil" />
            </dt>
            <dd data-testid="break-even">{formatBreakEven(data.breakEvenUnits)}</dd>
          </Reveal>
        </dl>
      </div>

      {verdict !== null && <Verdict verdict={verdict} data={data} />}
      {competitor !== null && (
        <p data-testid="competitor-note" className="rounded-2xl bg-muted p-4">
          {describeCompetitor(competitor)}
        </p>
      )}

      {showComposition && <CompositionGauge parts={compositionOf(data)} />}
      {showComposition && (
        <WhyPrice
          data={data}
          volume={calcul.volume ?? 0}
          targetMarginPct={own || calcul.margeMode === "montant" ? null : calcul.marge}
          feePct={calcul.frais}
          roundingStep={calcul.arrondi.pas}
        />
      )}
    </Reveal>
  );
}
