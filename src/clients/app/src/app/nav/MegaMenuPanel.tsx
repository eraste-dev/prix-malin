import { Link } from "react-router";
import { NavigationMenuLink } from "@/components/ui/navigation-menu";
import { MediaSlot } from "@/features/accueil/landing/MediaSlot";
import { Container } from "@/shared/layout/Container";
import { MENU_MEDIA, type MegaMenu, type MenuCard } from "./megaMenus";
import { SoonBadge } from "./SoonBadge";

function Card({ card }: { readonly card: MenuCard }) {
  const { Icon } = card;
  return (
    <NavigationMenuLink asChild className="gap-3 p-0 hover:bg-transparent focus:bg-transparent">
      <Link to={card.to} className="group/card">
        <MediaSlot
          media={MENU_MEDIA[card.to]}
          className="aspect-[4/3] transition-opacity group-hover/card:opacity-90"
          fallback={<Icon className="size-10 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />}
        />
        <span className="text-base font-semibold">{card.label}</span>
        <span className="-mt-2 text-muted-foreground">{card.description}</span>
      </Link>
    </NavigationMenuLink>
  );
}

/** Panneau pleine largeur : des cartes à image (emplacements à remplir), puis une colonne « Bientôt » ou « À voir ». */
export function MegaMenuPanel({ menu }: { readonly menu: MegaMenu }) {
  const { aside } = menu;
  return (
    <Container>
      <div className="grid grid-cols-[minmax(0,1fr)_20rem] gap-12 py-8">
        <div className="grid grid-cols-3 content-start gap-6">
          {menu.cards.map((card) => (
            <Card key={card.to} card={card} />
          ))}
        </div>
        <div className="grid content-start gap-4 border-l border-border pl-8">
          <p className="text-base font-semibold text-muted-foreground">{aside.title}</p>
          {aside.soon.map((item) => (
            <div key={item.label} aria-disabled="true" className="grid cursor-not-allowed gap-1 opacity-70">
              <span className="flex flex-wrap items-center gap-2 text-base font-semibold">
                {item.label}
                <SoonBadge />
              </span>
              <span className="text-muted-foreground">{item.description}</span>
            </div>
          ))}
        </div>
      </div>
    </Container>
  );
}
