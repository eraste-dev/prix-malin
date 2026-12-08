import { discountImpact, targetCost, type PriceBreakdown } from "@prix-malin/domain";
import { useState } from "react";
import { formatAmount, formatMoney } from "@/core/amount";
import { toAnalysisInput, type Calcul } from "@/core/model";
import { useStores } from "@/data/storeContext";
import { whatIf } from "@/features/calculer/lib/whatIf";
import { DisclosureToggle, Expand } from "@/shared/layout/Disclosure";
import { PillChoice, type PillOption } from "@/shared/form/PillChoice";

const LOSS_OPTIONS: readonly PillOption<number>[] = [
  { value: 0, label: "Aucune" },
  { value: 5, label: "5 %" },
  { value: 10, label: "10 %" },
  { value: 20, label: "20 %" },
];
const DISCOUNT_OPTIONS: readonly PillOption<number>[] = [5, 10, 20, 50].map((value) => ({ value, label: `${value} %` }));
const COST_RISE_OPTIONS: readonly PillOption<number>[] = [
  { value: 0, label: "Aucune" },
  { value: 10, label: "+10 %" },
  { value: 20, label: "+20 %" },
];
const SALES_DROP_OPTIONS: readonly PillOption<number>[] = [
  { value: 0, label: "Aucune" },
  { value: -10, label: "−10 %" },
  { value: -20, label: "−20 %" },
  { value: -30, label: "−30 %" },
];

interface ManagementPanelProps {
  readonly calcul: Calcul;
  readonly data: PriceBreakdown;
}

function Section({ title, children }: { readonly title: string; readonly children: React.ReactNode }) {
  return (
    <div className="grid gap-3">
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  );
}

/** Seuil de rentabilité détaillé (RG-19) : en phrases, pas en jargon. */
function thresholdText(data: PriceBreakdown): string {
  const { breakEvenUnits, breakEvenRevenue, breakEvenDays, safetyMargin } = data;
  if (breakEvenUnits === null || breakEvenRevenue === null || breakEvenDays === null || safetyMargin === null) {
    return "À ce prix, une vente ne couvre pas votre coût direct : aucun nombre de ventes ne paiera vos charges.";
  }
  const base = `Il vous faut ${formatAmount(breakEvenUnits)} ventes par mois, soit ${formatAmount(breakEvenRevenue)} F de ventes (environ ${breakEvenDays} jours), pour payer vos charges.`;
  const safety = Math.round(safetyMargin * 100);
  return safety >= 0
    ? `${base} Vous pouvez perdre ${safety} % de vos ventes avant de perdre de l'argent.`
    : `${base} Vous êtes ${-safety} % en dessous de ce seuil : vous perdez de l'argent chaque mois.`;
}

function discountText(calcul: Calcul, data: PriceBreakdown, discount: number | null): string {
  if (discount === null) return "Choisissez une remise pour voir combien de ventes en plus vous devez faire.";
  const result = discountImpact(toAnalysisInput(calcul), data, discount);
  if (!result.ok) return "Ces valeurs ne permettent pas de calculer l'effet d'une remise.";
  const effect = result.data;
  if (effect.kind === "NO_CONTRIBUTION") return "À ce prix, chaque vente ne rapporte déjà rien : une remise aggraverait la perte.";
  if (effect.kind === "LOSS_PER_SALE") {
    return `À ${formatAmount(effect.discountedPrice)} F, vous perdez de l'argent à chaque vente.`;
  }
  return `Avec ${discount} % de remise (prix à ${formatAmount(effect.discountedPrice)} F), il faut vendre ${formatAmount(effect.requiredVolume)} par mois pour gagner autant qu'avant, soit ${Math.round(effect.extraVolumeRatio * 100)} % de ventes en plus.`;
}

function targetText(calcul: Calcul): string {
  if (calcul.concurrent === null || calcul.concurrent <= 0) {
    return "Indiquez le prix du concurrent dans « Votre marge et le marché » : on calcule le coût d'achat à viser.";
  }
  const result = targetCost(toAnalysisInput(calcul), calcul.concurrent, calcul.marge);
  if (!result.ok) return "Ces valeurs ne permettent pas de calculer le coût cible.";
  const target = result.data;
  const where = `face à ${formatAmount(calcul.concurrent)} F, en gardant ${calcul.marge} %`;
  if (target.kind === "UNREACHABLE") {
    return `À ${formatAmount(calcul.concurrent)} F, vos charges ne sont pas couvertes, même sans coût d'achat : ce prix du marché est trop bas pour vous.`;
  }
  if (target.kind === "TOO_EXPENSIVE") {
    return `${where}, votre coût direct ne doit pas dépasser ${formatMoney(target.maxDirectCost)} F. Il est de ${formatMoney(target.currentDirectCost)} F : négociez ${formatMoney(target.gap)} F de moins, ou changez de fournisseur.`;
  }
  return `${where}, votre coût direct peut aller jusqu'à ${formatMoney(target.maxDirectCost)} F. Il est de ${formatMoney(target.currentDirectCost)} F : vous avez de la marge.`;
}

function signed(value: number): string {
  return `${value < 0 ? "−" : ""}${formatAmount(Math.abs(value))} F`;
}

function whatIfText(calcul: Calcul, data: PriceBreakdown, costRise: number, salesDrop: number): string {
  const result = whatIf(calcul, data.customerPrice, costRise, salesDrop);
  if (!result.ok) return "Ces valeurs ne permettent pas de calculer le « et si ».";
  if (costRise === 0 && salesDrop === 0) return `Bénéfice du mois à ce prix : ${signed(result.before)}. Choisissez un changement pour voir l'effet.`;
  const outcome = result.after < 0 ? " Vous perdriez de l'argent." : "";
  return `Bénéfice du mois : de ${signed(result.before)} à ${signed(result.after)}.${outcome}`;
}

/** « Piloter mon prix » (docs/21, lot G1) : pertes, seuil, remise, coût cible, « et si ? ». Replié par défaut. */
export function ManagementPanel({ calcul, data }: ManagementPanelProps) {
  const stores = useStores();
  const [open, setOpen] = useState(false);
  const [discount, setDiscount] = useState<number | null>(null);
  const [costRise, setCostRise] = useState(0);
  const [salesDrop, setSalesDrop] = useState(0);
  const lossPct = calcul.coutDirect.pertePct;

  return (
    <div className="grid gap-4">
      <DisclosureToggle
        expanded={open}
        collapsedLabel="Piloter mon prix"
        expandedLabel="Masquer le pilotage"
        onToggle={() => setOpen((value) => !value)}
      />
      {open && (
        <Expand className="grid gap-8 rounded-2xl bg-muted/50 p-4">
          <Section title="Seuil de rentabilité">
            <p data-testid="threshold-detail">{thresholdText(data)}</p>
          </Section>

          <Section title="Pertes : sur 100 achetés, combien se perdent ?">
            <PillChoice label="Part perdue" options={LOSS_OPTIONS} value={lossPct} onChange={stores.calc.getState().setPerte} />
            <p data-testid="loss-effect">
              {lossPct === 0
                ? "Casse, invendus, périmés : ils coûtent de l'argent. Indiquez-les pour que le prix les paie."
                : `Chaque unité vendue vous coûte en réalité ${formatMoney(data.directCost)} F, au lieu de ${formatMoney(data.directCost * (1 - lossPct / 100))} F.`}
            </p>
          </Section>

          <Section title="Si je fais une remise">
            <PillChoice label="Remise" options={DISCOUNT_OPTIONS} value={discount} onChange={setDiscount} />
            <p data-testid="discount-effect">{discountText(calcul, data, discount)}</p>
          </Section>

          <Section title="Quel coût d'achat viser ?">
            <p data-testid="target-effect">{targetText(calcul)}</p>
          </Section>

          <Section title="Et si…">
            <PillChoice label="Hausse des achats" options={COST_RISE_OPTIONS} value={costRise} onChange={setCostRise} />
            <PillChoice label="Baisse des ventes" options={SALES_DROP_OPTIONS} value={salesDrop} onChange={setSalesDrop} />
            <p data-testid="whatif-effect">{whatIfText(calcul, data, costRise, salesDrop)}</p>
          </Section>
        </Expand>
      )}
    </div>
  );
}
