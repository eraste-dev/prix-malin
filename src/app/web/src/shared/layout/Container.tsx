import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Le conteneur des écrans de landing : 1280 px au plus, marges de 20 / 32 / 64 px. La barre du haut et les sections
 * s'en servent toutes, pour que le logo, le texte et les boutons tombent sur les mêmes bords (DESIGN.md « Layout »).
 */
export function Container({ className, ...rest }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1280px] px-5 md:px-8 lg:px-16", className)} {...rest} />;
}
