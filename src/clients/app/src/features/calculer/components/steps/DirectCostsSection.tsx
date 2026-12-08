import { useEffect } from "react";
import type { Activity } from "@/core/activity";
import { materialsTotalOf, feesPerSaleOf, type Calcul } from "@/core/model";
import { useStores } from "@/data/storeContext";
import { FieldHeader } from "@/shared/layout/Disclosure";
import { HelpButton } from "@/shared/layout/HelpButton";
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

/** Coûts directs par unité, toujours détaillés, matières premières (fabrication) et frais par vente. */
export function DirectCostsSection({ calcul, activity, cost, focusId, onFocusId }: DirectCostsSectionProps) {
  const actions = useStores().calc.getState();
  const { coutDirect } = calcul;
  const help = <HelpButton term="cout-direct" />;

  // La saisie est toujours détaillée : un ancien total devient une première ligne, sans rien perdre.
  useEffect(() => {
    if (coutDirect.mode === "total") actions.setCostMode("detail");
  }, [calcul.id, coutDirect.mode]);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4">
        <FieldHeader title="Coûts directs par unité" help={help} />
        <CostLines
          lines={coutDirect.lignes}
          suggestions={activity.costSuggestions}
          total={cost}
          focusId={focusId}
          onAdd={(label) => onFocusId(actions.addCostLine(label === undefined ? {} : { label }))}
          onUpdate={actions.updateCostLine}
          onRemove={actions.removeCostLine}
        />
      </div>
      {calcul.type === "making" && (
        <RawMaterials
          materials={calcul.matieres}
          perUnit={materialsTotalOf(calcul)}
          focusId={focusId}
          onAdd={() => onFocusId(actions.addMaterial())}
          onUpdate={actions.updateMaterial}
          onRemove={actions.removeMaterial}
        />
      )}
      <VariableFees
        fees={calcul.fraisVariables}
        perSale={feesPerSaleOf(calcul)}
        focusId={focusId}
        onAdd={() => onFocusId(actions.addVariableFee())}
        onUpdate={actions.updateVariableFee}
        onRemove={actions.removeVariableFee}
      />
    </div>
  );
}
