import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/shared/display/BrandMark";
import { findArticle } from "@/shared/content/comprendre";
import { Container } from "@/shared/layout/Container";
import { InstallCard } from "@/shared/display/InstallCard";

interface FooterLink {
  readonly to: string;
  readonly label: string;
}

interface FooterColumn {
  readonly title: string;
  readonly links: readonly FooterLink[];
}

/** Trois guides mis en avant : leur propre libellé (« Fixer sa marge »), jamais le titre de l'article (L-36). */
const GUIDES = [
  { slug: "marge", label: "Fixer sa marge" },
  { slug: "seuil", label: "Calculer son seuil" },
  { slug: "prix", label: "Choisir son prix" },
] as const;

/** Libellés volontairement différents de ceux de la navigation : deux liens de même nom dans une page, jamais (L-36). */
const COLUMNS: readonly FooterColumn[] = [
  {
    title: "Outils",
    links: [
      { to: "/calculer", label: "Nouveau calcul" },
      { to: "/prix", label: "Mes prix enregistrés" },
      { to: "/activite", label: "Charges partagées" },
    ],
  },
  {
    title: "Ressources",
    links: [
      { to: "/comprendre", label: "Guides pour comprendre" },
      ...GUIDES.filter((guide) => findArticle(guide.slug) !== undefined).map((guide) => ({
        to: `/comprendre/${guide.slug}`,
        label: guide.label,
      })),
    ],
  },
  {
    title: "Liens utiles",
    links: [
      { to: "/reglages", label: "Préférences" },
      { to: "/exemple", label: "Exemple guidé" },
      { to: "/bienvenue", label: "Présentation en 3 écrans" },
    ],
  },
];

const LINK_CLASS =
  "inline-flex min-h-11 items-center rounded-md text-hero-foreground/75 outline-offset-4 transition-colors hover:text-hero-foreground focus-visible:outline-3 focus-visible:outline-ring";

interface SiteFooterProps {
  /** L'Accueil finit par un appel dans la même scène sombre, qui porte déjà l'invitation à installer : pas de doublon, pas de marge. */
  readonly continuesLanding?: boolean;
}

/** Le pied de page du site : l'invitation à installer l'app (hors Accueil), puis les liens utiles, dont « Préférences ». */
export function SiteFooter({ continuesLanding = false }: SiteFooterProps) {
  return (
    <footer className={cn("bg-hero pb-32 text-hero-foreground lg:pb-12", !continuesLanding && "mt-16")}>
      <Container className={cn("grid gap-16", continuesLanding ? "border-t border-hero-foreground/15 pt-16" : "pt-16 lg:pt-24")}>
        {!continuesLanding && <InstallCard />}

        <div className="grid gap-12 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="grid content-start gap-4">
            <Link to="/" aria-label="Prix Malin, accueil" className="w-fit rounded-md outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring">
              <BrandMark />
            </Link>
            <p className="max-w-xs text-hero-foreground/75">Le bon prix, calculé sur votre téléphone, sans internet.</p>
          </div>
          {COLUMNS.map((column) => (
            <nav key={column.title} aria-labelledby={`footer-${column.title}`} className="grid content-start gap-2">
              <h2 id={`footer-${column.title}`} className="mb-2 text-lg font-semibold">
                {column.title}
              </h2>
              <ul className="grid">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className={LINK_CLASS}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-hero-foreground/15 py-6 text-base text-hero-foreground/75">
          <p>© 2026 Prix Malin</p>
          <p>Vos prix restent sur votre téléphone.</p>
        </div>
      </Container>
    </footer>
  );
}
