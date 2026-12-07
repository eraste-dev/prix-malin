import { useState } from "react";
import { UserRound } from "lucide-react";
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
import { AccountMenu } from "./AccountMenu";
import { menuPaths, SERVICES_MENU, type MegaMenu } from "./megaMenus";
import { isActive } from "./navItems";
import { SoonBadge } from "./SoonBadge";

/** Distance de défilement à partir de laquelle la barre cesse d'être transparente sur le hero. */
const SOLID_AFTER_PX = 24;

const UNDERLINE = "after:absolute after:inset-x-4 after:bottom-1 after:h-0.5 after:rounded-full after:bg-current";

interface MenuEntryProps {
  readonly menu: MegaMenu;
  readonly pathname: string;
  readonly tone: string;
}

/** Un menu déroulant de la barre : le déclencheur, souligné quand la page courante est dans son menu, et son panneau. */
function MenuEntry({ menu, pathname, tone }: MenuEntryProps) {
  const active = menuPaths(menu).some((to) => isActive(pathname, { to, label: "", Icon: UserRound, end: false }));
  return (
    <NavigationMenuItem>
      <NavigationMenuTrigger className={cn("relative", tone, active && UNDERLINE)} aria-current={active ? "page" : undefined}>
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
  const overHero = pathname === "/" && !scrolled && openMenu === "";
  const tone = cn(
    "bg-transparent",
    overHero
      ? "text-hero-foreground/85 hover:bg-hero-foreground/15 hover:text-hero-foreground focus:bg-hero-foreground/15 focus:text-hero-foreground data-[state=open]:bg-hero-foreground/15 data-[state=open]:text-hero-foreground"
      : "text-muted-foreground hover:bg-muted hover:text-foreground focus:bg-muted focus:text-foreground data-[state=open]:bg-muted data-[state=open]:text-foreground",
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
      <Container>
        <NavigationMenu
          viewport
          onValueChange={setOpenMenu}
          aria-label="Navigation principale"
          className="static h-20 max-w-none flex-1 justify-start gap-8"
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

          <AccountMenu tone={tone} />

          <ThemeButton
            effective={effective}
            onToggle={toggle}
            className={cn(
              "bg-transparent shadow-none ring-0",
              overHero ? "text-hero-foreground hover:bg-hero-foreground/15" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          />
          <Link
            to="/calculer"
            className="inline-flex h-11 items-center rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-3 focus-visible:outline-ring"
          >
            Calculer un prix
          </Link>
        </NavigationMenu>
      </Container>
    </header>
  );
}
