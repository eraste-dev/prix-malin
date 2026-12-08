import type { ActivityId } from "@/core/activity";

/** Charges courantes proposées en pastilles (docs/15 E04). « Ma rémunération » est mise en avant : c'est l'oubli n° 1 (docs/13). */
export const REMUNERATION_LABEL = "Ma rémunération";

export const CHARGE_PRESETS: readonly string[] = [
  REMUNERATION_LABEL,
  "Loyer",
  "Électricité",
  "Eau",
  "Téléphone",
  "Mes déplacements",
  "Aide ou salarié",
];

/** Charges proposées en plus des courantes, communes à tous les types (lot B2, à valider par la comptable). */
const COMMON_EXTRA_PRESETS: readonly string[] = ["Internet", "Publicité", "Assurance", "Frais bancaires", "Patente et taxes"];

/** Pastilles de charges selon l'activité : l'usure du matériel et l'énergie n'ont de sens que pour qui produit ou travaille avec du matériel. */
export function chargePresetsFor(type: ActivityId): readonly string[] {
  const extra =
    type === "making"
      ? [...COMMON_EXTRA_PRESETS, "Usure du matériel", "Énergie de production"]
      : type === "service"
        ? [...COMMON_EXTRA_PRESETS, "Usure du matériel"]
        : COMMON_EXTRA_PRESETS;
  return [...CHARGE_PRESETS, ...extra];
}
