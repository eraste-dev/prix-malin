import { projectYear, type ProjectionResult } from "@prix-malin/domain";
import { toAnalysisInput, type Calcul } from "./model";

/** Ventes de chaque mois : en unités, ou en % des ventes par mois (100 % = le volume saisi), RG-21 / Q-32. */
export function monthlyVolumes(calcul: Calcul): readonly number[] {
  const base = calcul.volume ?? 0;
  const { mode, valeurs } = calcul.projection;
  return valeurs.map((value) => Math.round(mode === "pourcent" ? (base * value) / 100 : value));
}

/** Projection du prix donné (base HT/TTC affichée) sur les 12 mois saisis. */
export function projectCalcul(calcul: Calcul, price: number): ProjectionResult {
  return projectYear(toAnalysisInput(calcul), price, monthlyVolumes(calcul));
}

/** Change de mode de saisie en gardant les mêmes ventes : 100 % de 2 000 devient 2 000 unités, et inversement. */
export function convertProjection(calcul: Calcul, mode: Calcul["projection"]["mode"]): Calcul["projection"] {
  if (calcul.projection.mode === mode) return calcul.projection;
  const base = calcul.volume ?? 0;
  const valeurs =
    mode === "unites"
      ? calcul.projection.valeurs.map((pct) => Math.round((base * pct) / 100))
      : calcul.projection.valeurs.map((units) => (base > 0 ? Math.round((units / base) * 100) : 100));
  return { mode, valeurs };
}
