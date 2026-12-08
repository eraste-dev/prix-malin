import { Calculator, Settings, Store, Tag, type LucideIcon } from "lucide-react";
import type { LandingMedia } from "@/features/accueil/landing/MediaSlot";

/**
 * Contenu des menus de la barre de site (DESIGN.md « Navigation principale »). Données seules : le rendu est ailleurs.
 * Chaque carte a un emplacement image : tant que `MENU_MEDIA` ne le renseigne pas, une illustration (icône) le remplace.
 */
export interface MenuCard {
  readonly to: string;
  readonly label: string;
  readonly description: string;
  readonly Icon: LucideIcon;
}

/** Une fonction prévue mais pas construite : montrée grisée, jamais cliquable (pas de lien mort). */
export interface MenuSoon {
  readonly label: string;
  readonly description: string;
}

export interface MegaMenu {
  readonly id: string;
  readonly label: string;
  readonly cards: readonly MenuCard[];
  /** Colonne de droite : des éléments à venir et/ou une carte d'appel. */
  readonly aside: { readonly title: string; readonly soon: readonly MenuSoon[] };
}

/**
 * Images des cartes, par adresse. Déposer le fichier dans `public/menu/` et le déclarer ici, par exemple
 * `"/calculer": { kind: "image", src: "/menu/calculer.webp", alt: "" }` (4:3, ≤ 100 Ko ; alt vide : la carte a déjà son titre).
 */
export const MENU_MEDIA: Readonly<Record<string, LandingMedia | undefined>> = {
  "/calculer": { kind: "image", src: "/assets/images/calculatrice.webp", alt: "" },
  "/prix": { kind: "image", src: "/assets/images/comptes.webp", alt: "" },
  "/activite": {
    kind: "image",
    src: "/assets/images/agenda.webp",
    alt: "",
  },
};

export const SERVICES_MENU: MegaMenu = {
  id: "services",
  label: "Services",
  cards: [
    { to: "/calculer", label: "Prix conseillé", description: "Trois nombres suffisent pour votre prix.", Icon: Calculator },
    { to: "/prix", label: "Mes prix", description: "Retrouvez, dupliquez et comparez vos prix gardés.", Icon: Tag },
    { to: "/activite", label: "Mon activité", description: "Vos charges une seule fois, et le bilan du mois.", Icon: Store },
  ],
  aside: {
    title: "Bientôt",
    soon: [
      { label: "Alertes de marge", description: "Soyez prévenu quand un prix ne couvre plus vos coûts." },
      { label: "Catalogue de produits", description: "Tous vos produits et leurs prix au même endroit." },
    ],
  },
};

/** « Mon espace » : même panneau que Services ; une seule carte (Préférences), le compte étant annoncé « Bientôt ». */
export const ACCOUNT_MENU: MegaMenu = {
  id: "account",
  label: "Mon espace",
  cards: [{ to: "/reglages", label: "Préférences", description: "Thème, niveau de détail, sauvegarde, vos données.", Icon: Settings }],
  aside: {
    title: "Bientôt",
    soon: [{ label: "Compte et synchronisation", description: "Retrouvez vos prix sur plusieurs appareils." }],
  },
};

/** Toutes les adresses d'un menu : sert à souligner son déclencheur quand la page courante en fait partie. */
export function menuPaths(menu: MegaMenu): readonly string[] {
  return menu.cards.map((card) => card.to);
}
