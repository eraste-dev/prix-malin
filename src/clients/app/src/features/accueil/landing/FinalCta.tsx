import { useId, useRef } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { CtaButton } from "@/shared/display/CtaButton";
import { InstallCard } from "@/shared/display/InstallCard";
import { Container } from "@/shared/layout/Container";
import { ParallaxBackdrop } from "./ParallaxBackdrop";

interface FinalCtaProps {
  readonly onStart: () => void;
}

/**
 * L'appel final, dans la scène sombre du hero, teintée de terracotta pour se distinguer du pied de page qu'elle touche, avec un fond en parallaxe : la promesse et le bouton à gauche, l'invitation à
 * garder l'app sur son téléphone à droite (elle disparaît quand l'app est déjà installée). Un seul bloc, plus deux.
 */
export function FinalCta({ onStart }: FinalCtaProps) {
  const headingId = useId();
  const ref = useRef<HTMLElement>(null);
  return (
    <section ref={ref} aria-labelledby={headingId} className="relative isolate overflow-hidden bg-hero py-20 text-hero-foreground lg:py-28">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-primary/10" />
      <ParallaxBackdrop trigger={ref} />
      <Container className="relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div data-scroll-reveal className="grid justify-items-start gap-8">
          <div className="grid gap-4">
            <h2 id={headingId} className="text-4xl leading-[1.08] font-light text-balance lg:text-6xl">
              Prêt à fixer votre prix ?
            </h2>
            <p className="max-w-prose text-lg text-hero-foreground/80">Trois nombres suffisent pour votre premier prix.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <CtaButton type="button" icon={ArrowRight} onClick={onStart}>
              Calculer mon premier prix
            </CtaButton>
            <Link
              to="/bienvenue"
              className="inline-flex min-h-11 items-center rounded-md underline underline-offset-4 outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring"
            >
              Voir la présentation en 3 écrans
            </Link>
          </div>
        </div>
        <div data-scroll-reveal className="empty:hidden">
          <InstallCard stacked />
        </div>
      </Container>
    </section>
  );
}
