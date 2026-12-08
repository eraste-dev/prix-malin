import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { PriceCard, type CardContent } from "@/features/calculer/components/PriceCard";
import { exportCard } from "@/features/calculer/lib/exportCard";

interface ShareSheetProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  /** Le résumé texte, tel qu'il sera partagé (docs/15 E08). */
  readonly summary: string;
  readonly title: string;
  readonly card: CardContent;
}

const canShare = (): boolean => typeof navigator !== "undefined" && typeof navigator.share === "function";

/** Feuille « Partager » : aperçu du texte, partage natif si disponible, sinon copie. Rien ne part sans action. */
export function ShareSheet({ open, onOpenChange, summary, title, card }: ShareSheetProps) {
  const node = useRef<HTMLDivElement>(null);
  const [withDetails, setWithDetails] = useState(false);
  const [busy, setBusy] = useState(false);

  async function download(kind: "png" | "pdf"): Promise<void> {
    if (node.current === null) return;
    setBusy(true);
    try {
      await exportCard(node.current, title, kind);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) toast("Fiche impossible à créer. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(summary);
      toast("Résumé copié");
    } catch {
      toast("Copie impossible : sélectionnez le texte ci-dessus pour le copier.");
    }
  }

  async function share(): Promise<void> {
    try {
      await navigator.share({ title, text: summary });
    } catch (error) {
      // Annuler la feuille native n'est pas une erreur.
      if (error instanceof DOMException && error.name === "AbortError") return;
      toast("Partage impossible. Vous pouvez copier le résumé.");
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="mx-auto max-h-[92dvh] max-w-xl overflow-y-auto rounded-t-3xl px-5 pt-6 pb-8">
        <SheetHeader className="p-0">
          <SheetTitle className="text-xl font-light">Partager ce prix</SheetTitle>
          <SheetDescription>Rien n'est envoyé par l'application : vous choisissez où l'envoyer.</SheetDescription>
        </SheetHeader>
        <pre
          data-testid="share-preview"
          className="mt-4 max-h-64 overflow-auto rounded-2xl bg-muted p-4 text-base whitespace-pre-wrap select-text"
        >
          {summary}
        </pre>
        <div className="mt-6 flex flex-wrap gap-2">
          {canShare() && (
            <Button type="button" onClick={() => void share()} className="h-12 rounded-full px-6 text-base">
              Partager
            </Button>
          )}
          <Button
            type="button"
            variant={canShare() ? "outline" : "default"}
            onClick={() => void copy()}
            className="h-12 rounded-full px-6 text-base"
          >
            Copier
          </Button>
        </div>

        <section aria-label="Fiche prix" className="mt-8 grid gap-4">
          <h3 className="text-lg font-semibold">Fiche prix</h3>
          <div className="flex justify-center overflow-x-auto rounded-2xl bg-muted p-4">
            <PriceCard ref={node} content={card} withDetails={withDetails} />
          </div>
          <label className="flex items-center justify-between gap-4">
            <span>Afficher mes coûts et ma marge (pas pour un client)</span>
            <Switch checked={withDetails} onCheckedChange={setWithDetails} />
          </label>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" disabled={busy} onClick={() => void download("png")} className="h-12 rounded-full px-6 text-base">
              Image
            </Button>
            <Button type="button" variant="outline" disabled={busy} onClick={() => void download("pdf")} className="h-12 rounded-full px-6 text-base">
              PDF
            </Button>
          </div>
        </section>
      </SheetContent>
    </Sheet>
  );
}
