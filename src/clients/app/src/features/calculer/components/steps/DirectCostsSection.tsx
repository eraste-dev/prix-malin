import type { Activity } from "@/core/activity";
import { materialsTotalOf, feesPerSaleOf, type Calcul } from "@/core/model";
import { useStores } from "@/data/storeContext";
import { AmountField } from "@/shared/form/AmountField";
import { DisclosureToggle, Expand, FieldHeader } from "@/shared/layout/Disclosure";
import { removeWithUndo } from "@/shared/lib/undo";
import { HelpButton } from "@/shared/layout/HelpButton";
import { BEAT } from "@/shared/lib/motion";
import { CostLines } from "@/features/calculer/components/CostLines";
import { RawMaterials } from "@/features/calculer/components/RawMaterials";
import { VariableFees } from "@/features/calculer/components/VariableFees";

interface DirectCostsSectionProps {
  readonly calcul: Calcul;
  readonly activity: Activity;
  readonly cost: number | null;
  readonly focusId: string | null;
  readonly onFocusId: (id: string) => void;
}

/** Coûts directs par unité : total ou détail, matières premières (fabrication) et frais par vente. */
export function DirectCostsSection({ calcul, activity, cost, focusId, onFocusId }: DirectCostsSectionProps) {
  const actions = useStores().calc.getState();
  const { coutDirect } = calcul;
  const help = <HelpButton term="cout-direct" />;

  return (
    <div className="grid gap-4">
      {coutDirect.mode === "total" ? (
        <AmountField
          id="cost"
          label="Coûts directs par unité"
          hint="Tout ce que vous dépensez à chaque fois que vous vendez une unité : matières, emballage, transport."
          example="210"
          unit="FCFA"
          beat={BEAT.field1}
          action={help}
          value={coutDirect.total}
          onChange={actions.setCostTotal}
        />
      ) : (
        <Expand className="grid gap-4">
          <FieldHeader title="Coûts directs par unité" help={help} />
          <CostLines
            lines={coutDirect.lignes}
            suggestions={activity.costSuggestions}
            total={cost}
            focusId={focusId}
            onAdd={(label) => onFocusId(actions.addCostLine(label === undefined ? {} : { label }))}
            onUpdate={actions.updateCostLine}
            onRemove={(id) =>
              removeWithUndo("Ligne supprimée", coutDirect.lignes, id, actions.removeCostLine, (item, index) =>
                actions.restoreLine(calcul.id, { kind: "cost", item }, index),
              )
            }
          />
        </Expand>
      )}
      <DisclosureToggle
        expanded={coutDirect.mode === "detail"}
        collapsedLabel="Détailler mes coûts"
        expandedLabel="Revenir au total des coûts"
        onToggle={() => actions.setCostMode(coutDirect.mode === "total" ? "detail" : "total")}
      />
      {calcul.type === "making" && (
        <RawMaterials
          materials={calcul.matieres}
          perUnit={materialsTotalOf(calcul)}
          focusId={focusId}
          onAdd={() => onFocusId(actions.addMaterial())}
          onUpdate={actions.updateMaterial}
          onRemove={(id) =>
            removeWithUndo("Matière supprimée", calcul.matieres, id, actions.removeMaterial, (item, index) =>
              actions.restoreLine(calcul.id, { kind: "material", item }, index),
            )
          }
        />
      )}
      <VariableFees
        fees={calcul.fraisVariables}
        perSale={feesPerSaleOf(calcul)}
        focusId={focusId}
        onAdd={() => onFocusId(actions.addVariableFee())}
        onUpdate={actions.updateVariableFee}
        onRemove={(id) =>
          removeWithUndo("Frais supprimé", calcul.fraisVariables, id, actions.removeVariableFee, (item, index) =>
            actions.restoreLine(calcul.id, { kind: "fee", item }, index),
          )
        }
      />
    </div>
  );
}
