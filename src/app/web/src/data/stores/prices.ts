import { z } from "zod";
import { calculSchema } from "@/core/model";

/* Les prix d'avant les feuilles (ADR-0019) : le schéma sert à relire les anciennes sauvegardes. */

export const savedPriceSchema = z.object({
  id: z.string().min(1).max(64),
  nom: z.string().max(80),
  calcul: calculSchema,
  prixConseille: z.number().min(0).max(1e12),
  coutDeRevient: z.number().min(0).max(1e12),
  verdict: z.enum(["LOSS_PER_SALE", "FIXED_COSTS_NOT_COVERED", "PROFITABLE"]).nullable().optional(),
  creeLe: z.string().max(40),
  modifieLe: z.string().max(40),
});

export type SavedPrice = z.infer<typeof savedPriceSchema>;
