import { useNavigate } from "react-router";
import { toast } from "sonner";
import type { Calcul } from "@/core/model";
import type { OutcomeResult } from "@/core/outcome";
import { useStores } from "@/data/storeContext";

const snapshotOf = (result: OutcomeResult) => ({
  prixConseille: result.data.customerPrice,
  coutDeRevient: result.data.fullCost,
  verdict: result.verdict,
});

/** Enregistrer ou mettre à jour le prix en cours, avec le message de confirmation et le lien vers Mes prix. */
export function useSavePrice(effective: Calcul, result: OutcomeResult | null, linkedPriceId: string | null) {
  const stores = useStores();
  const navigate = useNavigate();
  const goToPrices = { label: "Voir", onClick: () => void navigate("/prix") };

  function savePrice(name: string): void {
    if (result === null) return;
    const actions = stores.calc.getState();
    actions.setNom(name);
    const id = stores.prices.getState().save({ ...effective, nom: name }, snapshotOf(result), name);
    actions.linkTo(id);
    toast("Prix enregistré", { description: "Retrouvez-le dans Mes prix.", action: goToPrices });
  }

  function updatePrice(name: string): void {
    if (result === null || linkedPriceId === null) return;
    stores.calc.getState().setNom(name);
    stores.prices.getState().update(linkedPriceId, { ...effective, nom: name }, snapshotOf(result), name);
    toast("Prix mis à jour", { action: goToPrices });
  }

  return { savePrice, updatePrice };
}
