import { z } from "zod";
import { persist } from "zustand/middleware";
import { createStore, type StoreApi } from "zustand/vanilla";
import type { ActivityId } from "@/core/activity";
import { MAX_VAT_RATE_PCT } from "@/core/model";
import { jsonStorage, type ReadFlags } from "@/data/persist";
import { STORAGE_KEYS, type StorageAdapter } from "@/data/storage";
import { clamp, PERSIST_VERSION } from "./common";

/** Version de l'onboarding : l'augmenter le fait rejouer à tout le monde (docs/14, `onboarding_vu`). */
export const ONBOARDING_VERSION = 1;

const settingsSchema = z.object({
  onboardingSeen: z.number().int().min(0).max(1000),
  tipsSeen: z.array(z.string().max(40)).max(100),
  lastActivity: z.enum(["resale", "making", "service"]).nullable(),
  /** Niveau de lecture : 1 Mon prix, 2 Mes marges, 3 Mon pilotage (docs/21, Q-38). Absent des anciens réglages. */
  niveau: z.number().int().min(1).max(3).default(1),
  /** Taux de TVA proposé quand on l'active sur un prix (Q-34). Absent des anciens réglages. */
  tvaDefaut: z.number().min(0).max(MAX_VAT_RATE_PCT).default(18),
  /** Rappel mensuel de revoir ses prix : activé, et dernier mois déjà traité (`AAAA-MM`). */
  rappel: z.boolean().default(true),
  moisVu: z.string().max(7).default(""),
});

type SettingsData = z.infer<typeof settingsSchema>;

export interface SettingsState extends SettingsData {
  readonly needsOnboarding: () => boolean;
  readonly markOnboardingSeen: () => void;
  readonly resetOnboarding: () => void;
  readonly hasSeenTip: (key: string) => boolean;
  readonly markTip: (key: string) => void;
  readonly resetTips: () => void;
  readonly setLastActivity: (activity: ActivityId) => void;
  readonly setNiveau: (niveau: 1 | 2 | 3) => void;
  readonly setTvaDefaut: (taux: number) => void;
  readonly setRappel: (actif: boolean) => void;
  readonly markMonth: (mois: string) => void;
  readonly resetAll: () => void;
}

const DEFAULT_SETTINGS: SettingsData = { onboardingSeen: 0, tipsSeen: [], lastActivity: null, niveau: 1, tvaDefaut: 18, rappel: true, moisVu: "" };

export function createSettingsStore(adapter: StorageAdapter): StoreApi<SettingsState> {
  const flags: ReadFlags = { unreadable: false };
  return createStore<SettingsState>()(
    persist<SettingsState, [], [], SettingsData>(
      (set, get) => ({
        ...DEFAULT_SETTINGS,
        needsOnboarding: () => get().onboardingSeen < ONBOARDING_VERSION,
        markOnboardingSeen: () => set({ onboardingSeen: ONBOARDING_VERSION }),
        resetOnboarding: () => set({ onboardingSeen: 0 }),
        hasSeenTip: (key) => get().tipsSeen.includes(key),
        markTip: (key) => set((state) => (state.tipsSeen.includes(key) ? state : { tipsSeen: [...state.tipsSeen, key] })),
        resetTips: () => set({ tipsSeen: [] }),
        setLastActivity: (lastActivity) => set({ lastActivity }),
        setNiveau: (niveau) => set({ niveau: clamp(Math.round(niveau), 1, 3) }),
        setTvaDefaut: (taux) => set((state) => ({ tvaDefaut: Number.isFinite(taux) ? clamp(taux, 0, MAX_VAT_RATE_PCT) : state.tvaDefaut })),
        setRappel: (rappel) => set({ rappel }),
        markMonth: (moisVu) => set({ moisVu }),
        resetAll: () => set({ ...DEFAULT_SETTINGS }),
      }),
      {
        name: STORAGE_KEYS.settings,
        version: PERSIST_VERSION,
        storage: jsonStorage<SettingsData>(adapter, flags),
        partialize: (state) => ({
          onboardingSeen: state.onboardingSeen,
          tipsSeen: state.tipsSeen,
          lastActivity: state.lastActivity,
          niveau: state.niveau,
          tvaDefaut: state.tvaDefaut,
          rappel: state.rappel,
          moisVu: state.moisVu,
        }),
        migrate: (persisted) => persisted as SettingsData,
        // Un réglage illisible est traité comme un premier lancement : jamais d'erreur (docs/14).
        merge: (persisted, current) => {
          const parsed = settingsSchema.safeParse(persisted);
          return parsed.success ? { ...current, ...parsed.data } : current;
        },
      },
    ),
  );
}
