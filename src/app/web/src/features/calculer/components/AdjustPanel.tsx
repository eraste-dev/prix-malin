import { useState, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { formatAmount, formatPercent } from "@/core/amount";
import { MAX_VAT_RATE_PCT } from "@/core/model";
import { useCalc, useStores } from "@/data/storeContext";
import { AmountField } from "@/shared/form/AmountField";
import { DecimalField } from "@/shared/form/DecimalField";
import { HelpButton } from "@/shared/layout/HelpButton";
import { PillChoice, type PillOption } from "@/shared/form/PillChoice";
import { Reveal } from "@/shared/layout/Reveal";
import { Segmented } from "@/shared/form/Segmented";

export const MARGIN_OPTIONS: readonly PillOption<number>[] = [
  { value: 10, label: "10 %" },
  { value: 20, label: "20 %" },
  { value: 30, label: "30 %" },
  { value: 40, label: "40 %" },
];

/** Frais de paiement (docs/15 E06) : espèces sans frais, Mobile Money 1 %. */
export const FEE_OPTIONS: readonly PillOption<number>[] = [
  { value: 0, label: "Espèces 0 %" },
  { value: 1, label: "Mobile Money 1 %" },
];

/** Pas d'arrondi proposés, en F : on arrondit toujours vers le haut (RG-06). */
export const ROUNDING_OPTIONS: readonly PillOption<number>[] = [5, 25, 50, 100, 500].map((step) => ({
  value: step,
  label: `${step} F`,
}));

const MAX_MARGIN_PCT = 70;

const MARGIN_MODES = [
  { value: "pourcent", label: "En %" },
  { value: "montant", label: "En F" },
] as const;

const VAT_BASES = [
  { value: "HT", label: "HT" },
  { value: "TTC", label: "TTC" },
] as const;

/** Un réglage : son intitulé à gauche, ses commandes à droite ; empilés quand la place manque. */
function Row({ title, help, children }: { readonly title: ReactNode; readonly help?: ReactNode; readonly children: ReactNode }) {
  return (
    <div className="grid gap-3 py-5 @2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] @2xl:items-start @2xl:gap-8">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <div className="font-semibold">{title}</div>
        {help}
      </div>
      <div className="grid content-start gap-3 empty:hidden">{children}</div>
    </div>
  );
}

/** Contenu de l'étape « Votre marge et le marché » (docs/15 E06, niveau 2) : chaque réglage recalcule le prix aussitôt. */
export function AdjustPanel() {
  const stores = useStores();
  const calcul = useCalc((state) => state.calcul);
  const actions = stores.calc.getState();
  const byAmount = calcul.margeMode === "montant";
  const [capped, setCapped] = useState(false);

  return (
    <Reveal beat={0} className="@container divide-y divide-border rounded-3xl bg-card px-5 md:px-8">
      <Row
        title={
          <>
            Ce que vous gardez sur chaque vente :{" "}
            <span data-testid="margin-current" className="whitespace-nowrap tabular-nums">
              {byAmount ? `${formatAmount(calcul.margeMontant ?? 0)} F` : `${calcul.marge} %`}
            </span>
          </>
        }
        help={<HelpButton term="marge" />}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-40">
            {byAmount ? (
              <AmountField
                id="margin-amount"
                label="Montant que vous gardez par vente"
                labelHidden
                hint="Le montant en francs que vous voulez garder sur chaque vente, une fois les frais payés."
                example="150"
                unit="F"
                value={calcul.margeMontant}
                onChange={actions.setMargeMontant}
              />
            ) : (
              <AmountField
                id="margin-pct"
                label="Marge en pourcentage (0 à 70)"
                labelHidden
                unit="%"
                value={calcul.marge}
                onChange={(marge) => {
                  setCapped((marge ?? 0) > MAX_MARGIN_PCT);
                  actions.setMarge(marge ?? 0);
                }}
              />
            )}
          </div>
          <Segmented label="Pourcentage ou montant" value={calcul.margeMode} options={MARGIN_MODES} onChange={actions.setMargeMode} />
        </div>
        {!byAmount && capped && (
          <p role="alert" className="font-medium text-destructive">
            {MAX_MARGIN_PCT} % au maximum.
          </p>
        )}
        {!byAmount && (
          <PillChoice
            label="Marge"
            options={MARGIN_OPTIONS}
            value={calcul.marge}
            onChange={(marge) => {
              setCapped(false);
              actions.setMarge(marge);
            }}
          />
        )}
      </Row>

      <Row title="Comment vos clients paient" help={<HelpButton term="frais" />}>
        <PillChoice label="Frais de paiement" options={FEE_OPTIONS} value={calcul.frais} onChange={actions.setFrais} />
      </Row>

      <Row
        title={<Label htmlFor="rounding" className="text-base font-semibold">Arrondir au prix rond supérieur</Label>}
        help={<Switch id="rounding" checked={calcul.arrondi.actif} onCheckedChange={(actif) => actions.setArrondi({ actif })} />}
      >
        {calcul.arrondi.actif && (
          <PillChoice
            label="Pas d'arrondi"
            options={ROUNDING_OPTIONS}
            value={calcul.arrondi.pas}
            onChange={(pas) => actions.setArrondi({ pas })}
          />
        )}
      </Row>

      <Row
        title={<Label htmlFor="vat" className="text-base font-semibold">Ajouter la TVA ({formatPercent(calcul.tva.taux)} %)</Label>}
        help={
          <Switch
            id="vat"
            checked={calcul.tva.actif}
            onCheckedChange={(actif) => actions.setTva(actif ? { actif, taux: stores.settings.getState().tvaDefaut } : { actif })}
          />
        }
      >
        {calcul.tva.actif && (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-28">
                <DecimalField id="vat-rate" label="Taux de TVA" unit="%" value={calcul.tva.taux} onChange={(taux) => actions.setTva({ taux })} />
              </div>
              <Segmented label="Prix affiché" value={calcul.tva.base} options={VAT_BASES} onChange={(base) => actions.setTva({ base })} />
            </div>
            <p className="text-base text-muted-foreground">
              Taux de TVA (de 0 à {MAX_VAT_RATE_PCT}). Le taux habituel est 18 %.
            </p>
          </>
        )}
      </Row>

      <Row title={<span aria-hidden="true">Prix du concurrent (facultatif)</span>}>
        <div className="max-w-60">
          <AmountField
            id="competitor"
            label="Prix du concurrent (facultatif)"
            labelHidden
            hint={
              calcul.tva.actif
                ? `Saisissez-le dans la même base que le prix affiché (${calcul.tva.base}).`
                : "Le prix auquel votre concurrent vend la même chose."
            }
            example="400"
            unit="F"
            value={calcul.concurrent}
            onChange={actions.setConcurrent}
          />
        </div>
      </Row>
    </Reveal>
  );
}
