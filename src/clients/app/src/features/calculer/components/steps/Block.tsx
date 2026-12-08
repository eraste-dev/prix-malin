import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";

/** Une section de « Vos chiffres » : sa propre carte blanche. */
export function Block({ children }: { readonly children: ReactNode }) {
  return <Card className="gap-4 rounded-3xl border-0 p-5 shadow-none sm:p-8">{children}</Card>;
}
