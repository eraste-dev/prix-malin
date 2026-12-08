import type { StoreApi } from "zustand/vanilla";
import { findActivity } from "@/core/activity";
import { createBilansStore, type BilansState } from "./bilans";
import type { StorageAdapter } from "@/data/storage";
import { createActivityStore, type ActivityState } from "./activity";
import { createCalcStore, type CalcState } from "./calc";
import { createPricesStore, type PricesState } from "./prices";
import { createSettingsStore, type SettingsState } from "./settings";

export * from "./activity";
export * from "./calc";
export * from "./prices";
export * from "./settings";

export interface AppStores {
  readonly calc: StoreApi<CalcState>;
  readonly prices: StoreApi<PricesState>;
  readonly settings: StoreApi<SettingsState>;
  readonly activity: StoreApi<ActivityState>;
  readonly bilans: StoreApi<BilansState>;
}

export function createAppStores(adapter: StorageAdapter): AppStores {
  return {
    calc: createCalcStore(adapter),
    prices: createPricesStore(adapter),
    settings: createSettingsStore(adapter),
    activity: createActivityStore(adapter),
    bilans: createBilansStore(adapter),
  };
}

/** « Effacer toutes mes données » (E13) : prix, brouillon, activité et réglages. */
export function wipeAll(stores: AppStores): void {
  stores.prices.getState().clear();
  stores.activity.getState().clear();
  stores.bilans.getState().clear();
  stores.calc.getState().reset();
  stores.settings.getState().resetAll();
}

export { findActivity };
