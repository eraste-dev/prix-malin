import { Button } from "@/components/ui/button";
import { useCalc, useStores } from "@/data/storeContext";

/**
 * Stockage abîmé (E14, NFR-09) : on dit clairement ce qui n'a pas pu être relu, sans bloquer.
 * L'app est déjà repartie d'un état sain ; ce message ne fait que prévenir.
 */
export function IntegrityBanners() {
  const stores = useStores();
  const draftLost = useCalc((state) => state.integrity.draftLost);

  return (
    <>
      {draftLost && (
        <Banner onDismiss={() => stores.calc.getState().dismissIntegrity()}>
          Une partie de vos feuilles n'a pas pu être relue et a été écartée.
        </Banner>
      )}
    </>
  );
}

function Banner({ children, onDismiss }: { readonly children: string; readonly onDismiss: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-muted p-4">
      <p>{children}</p>
      <Button type="button" variant="ghost" onClick={onDismiss} className="h-11 rounded-full px-4 text-base">
        Compris
      </Button>
    </div>
  );
}
