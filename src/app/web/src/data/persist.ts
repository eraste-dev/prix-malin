import type { PersistStorage, StorageValue } from "zustand/middleware";
import type { StorageAdapter } from "./storage";

export interface ReadFlags {
  /** Le stockage contenait quelque chose d'illisible (JSON cassé). */
  unreadable: boolean;
}

/** Persistance JSON qui ne lève jamais : lecture cassée = signal, écriture refusée = silence. */
export function jsonStorage<S>(adapter: StorageAdapter, flags: ReadFlags): PersistStorage<S> {
  return {
    getItem: (name) => {
      let raw: string | null = null;
      try {
        raw = adapter.getItem(name);
      } catch {
        return null;
      }
      if (raw === null) return null;
      try {
        return JSON.parse(raw) as StorageValue<S>;
      } catch {
        flags.unreadable = true;
        return null;
      }
    },
    setItem: (name, value) => {
      try {
        adapter.setItem(name, JSON.stringify(value));
      } catch {
        /* quota, navigation privée : l'état reste en mémoire */
      }
    },
    removeItem: (name) => {
      try {
        adapter.removeItem(name);
      } catch {
        /* rien à faire */
      }
    },
  };
}
