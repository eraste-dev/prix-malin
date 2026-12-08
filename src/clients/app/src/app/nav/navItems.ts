import { BookOpen, Calculator, House, Settings, Store, Tag } from "lucide-react";
import type { ComponentType } from "react";

export interface NavItem {
  readonly to: string;
  readonly label: string;
  readonly Icon: ComponentType<{ className?: string }>;
  /** Pour « / » : ne reste pas actif sur les autres pages. */
  readonly end: boolean;
}

export const HOME: NavItem = { to: "/", label: "Accueil", Icon: House, end: true };
export const CALCULATE: NavItem = { to: "/calculer", label: "Calculer", Icon: Calculator, end: false };
export const MY_PRICES: NavItem = { to: "/prix", label: "Mes prix", Icon: Tag, end: false };
export const ACTIVITY: NavItem = { to: "/activite", label: "Mon activité", Icon: Store, end: false };
export const LEARN: NavItem = { to: "/comprendre", label: "Guides", Icon: BookOpen, end: false };
export const SETTINGS: NavItem = { to: "/reglages", label: "Préférences", Icon: Settings, end: false };

/** Pilule mobile : trois liens directs, puis « Plus ». */
export const MOBILE_TABS: readonly NavItem[] = [HOME, CALCULATE, MY_PRICES];
export const MOBILE_MORE: readonly NavItem[] = [ACTIVITY, LEARN, SETTINGS];

/** Barre de site : les liens directs (l'accueil est le logo, « Calculer » est le bouton d'action ; Réglages vit dans le pied de page, sous « Préférences »). */
/** `ACTIVITY` et `LEARN` restent ici pour la pilule : la barre de site a ses menus (`megaMenus.ts`). */

export function isActive(pathname: string, { to, end }: NavItem): boolean {
  return end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
}
