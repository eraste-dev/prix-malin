import { useState, type ReactNode } from "react";
import { ArrowRight, UserRound } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/shared/display/BrandMark";
import { Container } from "@/shared/layout/Container";
import { useScrolled } from "@/shared/lib/useScrolled";
import { ThemeButton } from "@/shared/theme/ThemeButton";
import { useThemeContext } from "@/shared/theme/themeContext";
import { MegaMenuPanel } from "./MegaMenuPanel";
import { ACCOUNT_MENU, menuPaths, SERVICES_MENU, type MegaMenu } from "./megaMenus";
import { isActive } from "./navItems";
import { SoonBadge } from "./SoonBadge";

/** Distance de défilement à partir de laquelle la barre cesse d'être transparente sur le hero. */
const SOLID_AFTER_PX = 24;

/** Page courante : le filet reste tracé. */
const UNDERLINE = "after:scale-x-100";

/** Pas de pastille : un filet se trace de gauche à droite sous l'entrée (survol, focus clavier, menu ouvert, page courante). */
const LINE =
  "after:absolute after:inset-x-4 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100 focus-visible:after:scale-x-100 data-[state=open]:after:scale-x-100 motion-reduce:after:transition-none";
const NO_PILL = "bg-transparent hover:bg-transparent focus:bg-transparent data-[state=open]:bg-transparent data-[state=open]:hover:bg-transparent data-[state=open]:focus:bg-transparent";

interface MenuEntryProps {
  readonly menu: MegaMenu;
  readonly pathname: string;
  readonly tone: string;
  readonly icon?: ReactNode;
}

/** Un menu déroulant de la barre : le déclencheur, souligné quand la page courante est dans son menu, et son panneau. */
function MenuEntry({ menu, pathname, tone, icon }: MenuEntryProps) {
  const active = menuPaths(menu).some((to) => isActive(pathname, { to, label: "", Icon: UserRound, end: false }));
  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger className={cn("relative", tone, active && UNDERLINE)} aria-current={active ? "page" : undefined}>
        {icon}
        {menu.label}
      </NavigationMenuTrigger>
      <NavigationMenuContent className="md:w-full">
        <MegaMenuPanel menu={menu} />
      </NavigationMenuContent>
    </NavigationMenuItem>
  );
}

/**
 * Barre de site à partir de `lg` : logo, Services (méga menu à cartes image), Guides et Comparer (liens), puis Mon espace (petit menu), le thème et l'action
 * principale, le tout dans le conteneur du contenu. Sur l'Accueil elle flotte, transparente, par-dessus le hero ; dès
 * qu'on défile (et sur toutes les autres pages) elle devient blanche avec un filet. Le méga menu s'ouvre au survol,
 * au focus et au clic (Radix), Échap le ferme.
 */
export function DesktopHeader() {
  const { pathname } = useLocation();
  const { effective, toggle } = useThemeContext();
  const scrolled = useScrolled(SOLID_AFTER_PX);
  const [openMenu, setOpenMenu] = useState("");
  /** Un menu ouvert rend la barre blanche : le panneau blanc s’y raccorde et le texte reste lisible. */
  const overHero = (pathname === "/" || pathname === "/calculer") && !scrolled && openMenu === "";
  const tone = cn(
    NO_PILL,
    LINE,
    overHero
      ? "text-hero-foreground/80 after:bg-hero-foreground hover:text-hero-foreground focus:text-hero-foreground data-[state=open]:text-hero-foreground"
      : "text-muted-foreground after:bg-primary hover:text-foreground focus:text-foreground data-[state=open]:text-foreground",
  );
  // Les actions de droite forment un groupe : mêmes hauteurs (44 px), mêmes arrondis, un contour pour les secondaires.
  const outline = overHero
    ? "border border-hero-foreground/30 text-hero-foreground hover:bg-hero-foreground/15"
    : "border border-border text-foreground hover:bg-muted";
  const account = cn(
    NO_PILL,
    outline,
    "h-11 gap-2 rounded-full py-1 pr-4 pl-1 data-[state=open]:bg-muted",
    overHero && "data-[state=open]:bg-hero-foreground/15",
  );
  const learnActive = pathname.startsWith("/comprendre") || pathname.startsWith("/exemple");
  const compareActive = isActive(pathname, { to: "/comparer", label: "", Icon: UserRound, end: false });

  return (
    <header
      data-over-hero={overHero}
      className={cn(
        "fixed inset-x-0 top-0 z-30 border-b transition-colors",
        overHero ? "border-transparent bg-transparent text-hero-foreground" : "border-border bg-card text-foreground",
      )}
    >
      <Container className={cn(pathname.startsWith("/calculer") && "max-w-[2000px] lg:px-12")}>
        <NavigationMenu
          viewport
          onValueChange={setOpenMenu}
          aria-label="Navigation principale"
          // Radix entoure chaque liste d'une `div` : c'est elle qui doit s'étirer pour pousser les actions au bord droit.
          className="static h-20 max-w-none flex-1 justify-start gap-8 [&>div:first-of-type]:flex-1"
        >
          <NavLink to="/" end aria-label="Prix Malin, accueil" className="rounded-md outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring">
            <BrandMark />
          </NavLink>

          <NavigationMenuList className="w-full flex-1 justify-start gap-1">
            <MenuEntry menu={SERVICES_MENU} pathname={pathname} tone={tone} />
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link
                  to="/comprendre"
                  aria-current={learnActive ? "page" : undefined}
                  className={cn("relative flex-row items-center rounded-full px-4 py-2", tone, learnActive && UNDERLINE)}
                >
                  Guides
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link
                  to="/comparer"
                  aria-current={compareActive ? "page" : undefined}
                  className={cn("relative flex-row items-center gap-2 rounded-full px-4 py-2", tone, compareActive && UNDERLINE)}
                >
                  Comparer
                  <SoonBadge />
                </Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>

          <div className="flex items-center gap-2">
            <ThemeButton effective={effective} onToggle={toggle} className={cn("size-11 bg-transparent shadow-none ring-0", outline)} />
            <NavigationMenuList>
              <MenuEntry
                menu={ACCOUNT_MENU}
                pathname={pathname}
                tone={account}
                icon={
                  <span className={cn("grid size-8 place-items-center rounded-full", overHero ? "bg-hero-foreground/15" : "bg-muted")}>
                    <UserRound className="size-4" aria-hidden="true" />
                  </span>
                }
              />
            </NavigationMenuList>
            <Link
              to="/calculer"
              className="group/cta ml-2 inline-flex h-11 items-center gap-2 rounded-full bg-primary pr-5 pl-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-3 focus-visible:outline-ring"
            >
              Calculer un prix
              <ArrowRight className="size-4 transition-transform group-hover/cta:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
          </div>
        </NavigationMenu>
      </Container>
    </header>
  );
}
