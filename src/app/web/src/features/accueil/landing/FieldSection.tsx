import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { ARTICLES } from "@/shared/content/comprendre";
import { Awning, Bottle } from "@/shared/market/MarketParts";
import { LANDING_MEDIA } from "./media";
import { LandingSection } from "./LandingSection";
import { MediaSlot } from "./MediaSlot";

const FEATURED_ARTICLES = ARTICLES.slice(0, 3);

/** Repli du second visuel : le comptoir seul, sans l'étiquette (l'étal complet est dans le hero). */
function StallArt() {
  return (
    <svg viewBox="0 0 320 150" aria-hidden="true" className="block w-full">
      <rect x="0" y="132" width="320" height="18" className="fill-border" />
      <Awning height={40} />
      <Bottle x={72} baseY={132} body="fill-positive" />
      <Bottle x={116} baseY={132} body="fill-primary" />
      <Bottle x={160} baseY={132} body="fill-positive" />
      <Bottle x={204} baseY={132} body="fill-primary" />
      <Bottle x={248} baseY={132} body="fill-positive" />
    </svg>
  );
}

/** Le terrain : un visuel du marché et trois articles pour comprendre son prix. */
export function FieldSection() {
  return (
    <LandingSection
      title="Des mots simples, pas du jargon"
      intro="De gros chiffres, un écran qui se lit en plein jour, et trois articles pour comprendre son prix."
      className="lg:grid-cols-2 lg:items-start lg:gap-x-16"
    >
      <div data-scroll-reveal className="lg:row-span-2 lg:row-start-1 lg:self-stretch">
        <MediaSlot media={LANDING_MEDIA.field} fallback={<StallArt />} className="aspect-[4/3] lg:aspect-auto lg:h-full lg:[&>img]:absolute lg:[&>img]:inset-0" />
      </div>
      <ul className="grid gap-3 lg:col-start-2">
        {FEATURED_ARTICLES.map((article, index) => (
          <li key={article.slug} data-scroll-reveal>
            <Link
              to={`/comprendre/${article.slug}`}
              className="group/article flex min-h-12 items-center gap-5 rounded-3xl bg-card p-6 outline-offset-4 motion-safe:transition-transform motion-safe:duration-300 motion-safe:hover:translate-x-1 focus-visible:outline-3 focus-visible:outline-ring"
            >
              <span aria-hidden="true" className="text-3xl font-light text-muted-foreground/60 tabular-nums">
                0{index + 1}
              </span>
              <span className="grid flex-1 gap-1">
                <span className="text-xl font-light">{article.title}</span>
                <span className="text-muted-foreground">{article.summary}</span>
              </span>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted motion-safe:transition-colors group-hover/article:bg-primary group-hover/article:text-primary-foreground">
                <ArrowRight className="size-5" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </LandingSection>
  );
}
