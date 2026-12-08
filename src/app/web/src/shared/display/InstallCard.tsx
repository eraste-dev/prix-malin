import { Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useInstallPrompt } from "@/shared/lib/useInstallPrompt";

/**
 * « Gardez Prix Malin sur votre téléphone » : l'installation rend l'app disponible sans internet, comme une application.
 * `stacked` : le bouton passe sous le texte (colonne étroite). Un bouton quand le navigateur sait la proposer, sinon la consigne du menu ; rien quand l'app est déjà installée.
 */
export function InstallCard({ stacked = false }: { readonly stacked?: boolean }) {
  const { isInstalled, canPrompt, install } = useInstallPrompt();
  if (isInstalled) return null;

  return (
    <div className={cn("grid items-center gap-6 rounded-3xl bg-hero-foreground/10 p-8 lg:p-10", !stacked && "lg:grid-cols-[minmax(0,1fr)_auto]")}>
      <div className="grid gap-2">
        <h2 className="text-2xl font-light lg:text-3xl">Gardez Prix Malin sur votre téléphone</h2>
        <p className="max-w-xl text-hero-foreground/80">
          {canPrompt
            ? "Installée, elle s'ouvre comme une application et marche sans internet."
            : "Dans le menu de votre navigateur, choisissez « Ajouter à l'écran d'accueil » : elle s'ouvrira comme une application et marchera sans internet."}
        </p>
      </div>
      {canPrompt && (
        <Button
          type="button"
          onClick={() => void install()}
          className="h-12 w-fit rounded-full bg-hero-foreground px-6 text-base text-hero hover:bg-hero-foreground/90"
        >
          <Download className="size-5" aria-hidden="true" />
          Installer l'application
        </Button>
      )}
    </div>
  );
}
