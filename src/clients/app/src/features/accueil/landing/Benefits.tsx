import type { ReactNode } from "react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { LandingSection } from "./LandingSection";

/** Part de chaque poste dans le prix du bissap de l'exemple (docs/03) : la marge est la part qu'on garde. */
const PRICE_SHARES = [
  { label: "Coût direct", grow: "flex-[46.7]", color: "bg-hero-foreground/70" },
  { label: "Charges", grow: "flex-[24.4]", color: "bg-hero-foreground/40" },
  { label: "Frais", grow: "flex-[1]", color: "bg-hero-foreground/25" },
  { label: "Marge", grow: "flex-[27.9]", color: "bg-primary" },
] as const;

/** Les visuels sont des décors dessinés : masqués aux lecteurs d'écran, le texte du bloc dit déjà tout. */
function MarginVisual() {
  return (
    <div aria-hidden="true" className="grid gap-5 self-center">
      <p className="text-6xl font-light tabular-nums lg:text-7xl">
        27,9 % <span className="text-xl text-hero-foreground/70">de marge</span>
      </p>
      <div className="flex h-4 gap-1 overflow-hidden rounded-full">
        {PRICE_SHARES.map((share) => (
          <span key={share.label} className={cn("h-full rounded-full", share.grow, share.color)} />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-base text-hero-foreground/75">
        {PRICE_SHARES.map((share) => (
          <li key={share.label} className="flex items-center gap-2">
            <span className={cn("size-3 rounded-full", share.color)} />
            {share.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PayVisual() {
  return (
    <div aria-hidden="true" className="grid gap-2">
      {[
        { label: "Espèces", fee: "0 %" },
        { label: "Mobile Money", fee: "1 %" },
      ].map((row) => (
        <span key={row.label} className="flex items-center justify-between rounded-full bg-primary-foreground/15 px-5 py-2.5 text-lg">
          {row.label}
          <span className="font-semibold tabular-nums">{row.fee}</span>
        </span>
      ))}
    </div>
  );
}

function NotebookVisual() {
  return (
    <div aria-hidden="true" className="grid gap-2">
      {["Jus de bissap", "Pagne wax", "Tresses"].map((name, index) => (
        <span
          key={name}
          className={cn(
            "relative flex items-center justify-between rounded-2xl bg-muted py-2.5 pr-5 pl-9 text-base",
            index === 0 && "bg-primary/15",
          )}
        >
          <span className="absolute top-1/2 left-4 size-2 -translate-y-1/2 rounded-full bg-card" />
          {name}
          <span className="text-muted-foreground">{["450 F", "7 500 F", "3 000 F"][index]}</span>
        </span>
      ))}
    </div>
  );
}

function ChargesVisual() {
  return (
    <div aria-hidden="true" className="grid gap-3">
      <p className="text-3xl font-light tabular-nums">220 000 F <span className="text-base text-muted-foreground">par mois</span></p>
      <div className="flex h-3 gap-1 overflow-hidden rounded-full">
        <span className="h-full flex-[5] rounded-full bg-foreground" />
        <span className="h-full flex-[3] rounded-full bg-foreground/60" />
        <span className="h-full flex-[2] rounded-full bg-primary" />
      </div>
      <p className="text-base text-muted-foreground">réparties entre 3 produits</p>
    </div>
  );
}

function ArticlesVisual() {
  return (
    <div aria-hidden="true" className="flex flex-wrap gap-2">
      {["Marge", "Coût de revient", "Seuil"].map((word, index) => (
        <span
          key={word}
          className={cn("rounded-full px-4 py-2 text-base", index === 1 ? "bg-foreground text-background" : "bg-muted text-muted-foreground")}
        >
          {word}
        </span>
      ))}
    </div>
  );
}

interface Benefit {
  readonly title: string;
  readonly text: string;
  readonly visual: ReactNode;
  /** Destination du bloc ; sans lien, le bloc explique seulement. */
  readonly to?: string;
  /** Place et teinte dans la grille de 6 colonnes (`lg`) : des blocs de tailles et de couleurs différentes. */
  readonly className: string;
}

const BENEFITS: readonly Benefit[] = [
  {
    title: "Votre marge, sur le prix",
    text: "Vous choisissez la part du prix que vous gardez : le calcul part de là, pas du coût.",
    visual: <MarginVisual />,
    className: "bg-hero text-hero-foreground lg:col-span-4 lg:grid-cols-2 lg:items-center lg:p-12",
  },
  {
    title: "Mobile Money compris",
    text: "Les frais de paiement entrent dans le prix : 0 % en espèces, 1 % en Mobile Money.",
    visual: <PayVisual />,
    className: "bg-primary text-primary-foreground lg:col-span-2",
  },
  {
    title: "Un carnet de prix",
    text: "Gardez chaque prix, dupliquez-le, retrouvez-le quand vous en avez besoin.",
    visual: <NotebookVisual />,
    to: "/prix",
    className: "bg-card lg:col-span-2",
  },
  {
    title: "Vos charges, une seule fois",
    text: "Saisissez-les dans Mon activité : elles se répartissent entre vos produits.",
    visual: <ChargesVisual />,
    to: "/activite",
    className: "bg-muted lg:col-span-2",
  },
  {
    title: "Des articles pour comprendre",
    text: "Ce que sont une marge, un coût de revient, un seuil : en quelques minutes de lecture.",
    visual: <ArticlesVisual />,
    to: "/comprendre",
    className: "bg-card lg:col-span-2",
  },
];

/** Cinq blocs de tailles et de teintes différentes, chacun avec son visuel ; ceux qui ouvrent un écran se touchent en entier. */
export function Benefits() {
  return (
    <LandingSection title="Ce que vous gardez en main">
      <ul className="grid gap-4 lg:grid-cols-6 lg:gap-6">
        {BENEFITS.map(({ title, text, visual, to, className }) => (
          <li
            key={title}
            data-scroll-reveal
            className={cn(
              "relative grid content-between gap-8 rounded-3xl p-8 motion-safe:transition-transform motion-safe:duration-300",
              to !== undefined && "motion-safe:hover:-translate-y-1",
              className,
            )}
          >
            {visual}
            <div className="grid gap-2">
              <h3 className="text-2xl leading-tight font-light">
                {to === undefined ? (
                  title
                ) : (
                  <Link
                    to={to}
                    className="rounded-md outline-offset-4 after:absolute after:inset-0 after:rounded-3xl focus-visible:outline-3 focus-visible:outline-ring"
                  >
                    {title}
                  </Link>
                )}
              </h3>
              <p className="max-w-prose opacity-75">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </LandingSection>
  );
}
