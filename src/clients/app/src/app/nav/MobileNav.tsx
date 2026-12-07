import { MoreVertical } from "lucide-react";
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
import { isActive, MOBILE_MORE, MOBILE_TABS } from "./navItems";

/**
 * Navigation mobile et tablette : pilule flottante en bas (la page active montre son nom, les autres seulement leur
 * icône). Trois destinations directes ; Comprendre et Réglages sont derrière « Plus » (menu). Le bouton de thème reste
 * dans l'en-tête de chaque page. Au-delà de `lg`, c'est `DesktopHeader` qui prend le relais.
 */
export function MobileNav() {
  const { pathname } = useLocation();
  const isMoreActive = MOBILE_MORE.some((tab) => isActive(pathname, tab));

  return (
    <nav
      aria-label="Navigation principale"
      className="fixed inset-x-0 bottom-0 z-10 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <Reveal as="ul" variant="fade" beat={BEAT.footer} className="flex gap-1 rounded-full bg-card p-1.5 shadow-lg ring-1 ring-border">
        {MOBILE_TABS.map(({ to, label, Icon, end }, index) => (
          <Reveal as="li" key={to} beat={BEAT.footer} sub={index + 1}>
            <NavLink
              to={to}
              end={end}
              aria-label={label}
              className={({ isActive: active }) =>
                cn(
                  "flex h-12 min-w-12 items-center justify-center gap-2 rounded-full px-3 text-base transition-colors focus-visible:outline-3 focus-visible:outline-ring",
                  active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                )
              }
            >
              {({ isActive: active }) => (
                <>
                  <Icon className="size-5" aria-hidden="true" />
                  {active && <span>{label}</span>}
                </>
              )}
            </NavLink>
          </Reveal>
        ))}
        <Reveal as="li" beat={BEAT.footer} sub={MOBILE_TABS.length + 1}>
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
                {isMoreActive && <span>Plus</span>}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={8}>
              {MOBILE_MORE.map((tab) => (
                <DropdownMenuItem key={tab.to} asChild>
                  <NavLink
                    to={tab.to}
                    end={tab.end}
                    className={cn("flex items-center gap-2", isActive(pathname, tab) && "font-medium text-primary")}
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
