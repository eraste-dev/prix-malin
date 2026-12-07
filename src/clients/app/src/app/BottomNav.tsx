import { BookOpen, Calculator, House, MoreVertical, Settings, Tag } from "lucide-react";
import type { ComponentType } from "react";
import { NavLink, useLocation } from "react-router";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { BEAT } from "@/shared/lib/motion";
import { Reveal } from "@/shared/layout/Reveal";

interface Tab {
  readonly to: string;
  readonly label: string;
  readonly Icon: ComponentType<{ className?: string }>;
  /** Pour « / » : ne reste pas actif sur les autres pages. */
  readonly end: boolean;
}

/** Destinations directes : toujours un lien visible. */
const TABS: readonly Tab[] = [
  { to: "/", label: "Accueil", Icon: House, end: true },
  { to: "/calculer", label: "Calculer", Icon: Calculator, end: false },
  { to: "/prix", label: "Mes prix", Icon: Tag, end: false },
];

/** Destinations secondaires : derrière le bouton « Plus » (menu ⋮). */
const MORE_TABS: readonly Tab[] = [
  { to: "/comprendre", label: "Comprendre", Icon: BookOpen, end: false },
  { to: "/reglages", label: "Réglages", Icon: Settings, end: false },
];

function isTabActive(pathname: string, { to, end }: Tab): boolean {
  return end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
}

/**
 * Navigation principale : **barre flottante en pilule, en bas** sur mobile et tablette (la page active montre
 * son nom, les autres seulement leur icône) ; **barre en haut, pleine largeur** à partir de `lg` (icône et nom
 * toujours visibles, comme une barre de PC), un seul jeu de liens dans le DOM pour les deux (docs/ui-ux). Les
 * trois destinations principales restent des liens directs, centrés à `lg` ; Comprendre et Réglages se rejoignent
 * derrière un bouton « Plus » (menu), qui s'échappe de la pilule pour se placer à côté du bouton de thème.
 */
export function BottomNav() {
  const { pathname } = useLocation();
  const isMoreActive = MORE_TABS.some((tab) => isTabActive(pathname, tab));

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-10 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:top-0 lg:bottom-auto lg:grid lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:border-b lg:border-border lg:bg-background lg:px-6 lg:py-3"
    >
      <span className="hidden text-lg font-semibold lg:block">Prix Malin</span>
      <Reveal
        as="ul"
        variant="fade"
        beat={BEAT.footer}
        className="flex gap-1 rounded-full bg-card p-1.5 shadow-lg ring-1 ring-border lg:gap-2 lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none lg:ring-0"
      >
        {TABS.map(({ to, label, Icon, end }, index) => (
          <Reveal as="li" key={to} beat={BEAT.footer} sub={index + 1}>
            <NavLink
              to={to}
              end={end}
              aria-label={label}
              className={({ isActive }) =>
                cn(
                  "flex h-12 min-w-12 items-center justify-center gap-2 rounded-full px-3 text-base transition-colors focus-visible:outline-3 focus-visible:outline-ring",
                  isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="size-5" aria-hidden="true" />
                  <span className={isActive ? "inline" : "hidden lg:inline"}>{label}</span>
                </>
              )}
            </NavLink>
          </Reveal>
        ))}
        {/* Échappe de la pilule à `lg` (même ancre fixe que le bouton de thème) plutôt que dupliqué (docs/ui-ux). */}
        <Reveal
          as="li"
          beat={BEAT.footer}
          sub={TABS.length + 1}
          className="lg:absolute lg:top-3 lg:right-20"
        >
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Plus"
                aria-current={isMoreActive ? "page" : undefined}
                className={cn(
                  "flex h-12 min-w-12 items-center justify-center gap-2 rounded-full px-3 text-base transition-colors focus-visible:outline-3 focus-visible:outline-ring",
                  isMoreActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <MoreVertical className="size-5" aria-hidden="true" />
                <span className={isMoreActive ? "inline" : "hidden lg:inline"}>Plus</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8}>
              {MORE_TABS.map((tab) => (
                <DropdownMenuItem key={tab.to} asChild>
                  <NavLink
                    to={tab.to}
                    end={tab.end}
                    className={cn("flex items-center gap-2", isTabActive(pathname, tab) && "font-medium text-primary")}
                  >
                    <tab.Icon className="size-4" aria-hidden="true" />
                    {tab.label}
                  </NavLink>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </Reveal>
      </Reveal>
    </nav>
  );
}
