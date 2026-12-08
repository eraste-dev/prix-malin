import { useIsDesktop } from "@/shared/lib/useMediaQuery";
import { DesktopHeader } from "./nav/DesktopHeader";
import { MobileNav } from "./nav/MobileNav";

/** La navigation principale : barre de site à partir de `lg`, pilule flottante en dessous. Un seul des deux existe. */
export function AppNav() {
  return useIsDesktop() ? <DesktopHeader /> : <MobileNav />;
}
