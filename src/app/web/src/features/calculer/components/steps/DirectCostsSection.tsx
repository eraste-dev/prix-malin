import { useEffect } from "react";
import type { Activity } from "@/core/activity";
import { materialsTotalOf, feesPerSaleOf, type Calcul } from "@/core/model";
import { useStores } from "@/data/storeContext";
import { FieldHeader } from "@/shared/layout/Disclosure";
import { removeWithUndo } from "@/shared/lib/undo";
import { HelpButton } from "@/shared/layout/HelpButton";
import { CostLines } from "@/features/calculer/components/CostLines";
import { RawMaterials } from "@/features/calculer/components/RawMaterials";
import { VariableFees } from "@/features/calculer/components/VariableFees";
import { Block } from "./Block";

interface DirectCostsSectionProps {
  readonly calcul: Calcul;
  readonly activity: Activity;
  readonly cost: number | null;
  readonly focusId: string | null;
  readonly onFocusId: (id: string) => void;
}

/** Coûts directs par unité : toujours détaillés, matières premières (fabrication) et frais par vente. */
export function DirectCostsSection({ calcul, activity, cost, focusId, onFocusId }: DirectCostsSectionProps) {
  const actions = useStores().calc.getState();
  const { coutDirect } = calcul;
  const help = <HelpButton term="cout-direct" />;

  // La saisie est toujours détaillée : un ancien total devient une première ligne, sans rien perdre.
  useEffect(() => {
    if (coutDirect.mode === "total") actions.setCostMode("detail");
  }, [calcul.id, coutDirect.mode]);

  return (
    <>
      <Block>
        <FieldHeader title={activity.words.costTitle} help={help} />
        <CostLines
          onCreate={(item) => actions.restoreLine(calcul.id, { kind: "cost", item }, 0)}
          lines={coutDirect.lignes}
          suggestions={activity.costSuggestions}
          example={activity.words.costExample}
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
      </Block>
      {calcul.type === "making" && (
        <Block>
          <RawMaterials
            onCreate={(item) => actions.restoreLine(calcul.id, { kind: "material", item }, 0)}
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
        </Block>
      )}
      <Block>
        <VariableFees
          onCreate={(item) => actions.restoreLine(calcul.id, { kind: "fee", item }, 0)}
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
      </Block>
    </>
  );
}
