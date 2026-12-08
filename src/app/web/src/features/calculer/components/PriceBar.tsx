import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { formatAmount } from "@/core/amount";

const RESULT_ID = "step-result";

/** Le prix en direct pendant la saisie sur mobile ; il s'efface quand le résultat est à l'écran (DESIGN.md « price-bar »). */
export function PriceBar({ label, price }: { readonly label: string; readonly price: number }) {
  const [resultVisible, setResultVisible] = useState(false);

  useEffect(() => {
    const target = document.getElementById(RESULT_ID);
    if (target === null || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setResultVisible(entry?.isIntersecting ?? false));
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  if (resultVisible) return null;
  return (
    <div
      data-testid="price-bar"
      className="fixed inset-x-4 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-10 mx-auto flex max-w-xl items-center justify-between gap-3 rounded-2xl bg-card py-2 pr-2 pl-4 shadow-lg ring-1 ring-border"
    >
      <p className="grid">
        <span className="text-muted-foreground">{label}</span>
        <span className="text-xl font-semibold tabular-nums">{formatAmount(price)} F</span>
      </p>
      <Button
        type="button"
        variant="outline"
        onClick={() => document.getElementById(RESULT_ID)?.scrollIntoView({ block: "start" })}
        className="h-11 rounded-full px-4"
      >
        Voir le détail
      </Button>
    </div>
  );
}
