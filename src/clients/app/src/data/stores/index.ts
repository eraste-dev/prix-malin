import type { StoreApi } from "zustand/vanilla";
import { findActivity } from "@/core/activity";
import { createBilansStore, type BilansState } from "./bilans";
import type { StorageAdapter } from "@/data/storage";
import { createCalcStore, type CalcState } from "./calc";
import { createSettingsStore, type SettingsState } from "./settings";

export * from "./calc";
export * from "./prices";
export * from "./settings";

export interface AppStores {
  readonly calc: StoreApi<CalcState>;
  readonly settings: StoreApi<SettingsState>;
  readonly bilans: StoreApi<BilansState>;
}

export function createAppStores(adapter: StorageAdapter): AppStores {
  return {
    calc: createCalcStore(adapter),
    settings: createSettingsStore(adapter),
    bilans: createBilansStore(adapter),
  };
}

/** « Effacer toutes mes données » (E13) : feuilles, bilans et réglages. */
export function wipeAll(stores: AppStores): void {
  stores.bilans.getState().clear();
  stores.calc.getState().reset();
  stores.settings.getState().resetAll();
}

export { findActivity };
