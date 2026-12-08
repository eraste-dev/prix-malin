import { useEffect, useState } from "react";
import { useMediaQuery } from "./useMediaQuery";

/** L'événement non standard de Chrome et Edge qui permet de proposer l'installation (PWA). */
interface InstallPromptEvent extends Event {
  readonly prompt: () => Promise<void>;
  readonly userChoice: Promise<{ readonly outcome: "accepted" | "dismissed" }>;
}

export interface InstallPrompt {
  /** L'app tourne déjà comme une application installée : rien à proposer. */
  readonly isInstalled: boolean;
  /** Le navigateur sait déclencher l'installation lui-même. */
  readonly canPrompt: boolean;
  readonly install: () => Promise<void>;
}

/** Garde l'invitation d'installation du navigateur pour l'afficher quand on le décide (pied de page). */
export function useInstallPrompt(): InstallPrompt {
  const isInstalled = useMediaQuery("(display-mode: standalone)");
  const [event, setEvent] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const onPrompt = (raw: Event): void => {
      raw.preventDefault();
      setEvent(raw as InstallPromptEvent);
    };
    const onInstalled = (): void => setEvent(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install(): Promise<void> {
    if (event === null) return;
    await event.prompt();
    await event.userChoice;
    setEvent(null);
  }

  return { isInstalled, canPrompt: event !== null, install };
}
