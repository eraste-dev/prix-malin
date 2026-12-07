import type { ReactNode } from "react";
import { ArrowRight, Tag } from "lucide-react";
import { CtaButton } from "@/shared/display/CtaButton";
import { Container } from "@/shared/layout/Container";
import { HomeStall } from "@/shared/market/HomeStall";
import { BEAT } from "@/shared/lib/motion";
import { useIsDesktop } from "@/shared/lib/useMediaQuery";
import { Reveal } from "@/shared/layout/Reveal";
import { ThemeButton } from "@/shared/theme/ThemeButton";
import { useThemeContext } from "@/shared/theme/themeContext";
import { HeroTitle } from "./HeroTitle";
import { LANDING_MEDIA } from "./media";
import { MediaSlot } from "./MediaSlot";

interface HeroProps {
  /** Dernier prix enregistré, montré sur l'étiquette de l'étal ; `null` s'il n'y en a pas. */
  readonly lastPrice: number | null;
  readonly onStart: (testOwnPrice: boolean) => void;
  /** « Reprendre » : posé au-dessus du titre quand un calcul est commencé. */
  readonly resume?: ReactNode;
}

/** Repli tant qu’aucune vidéo ni photo n’est fournie : l’étal illustré, sur la scène sombre. */
function StallBackdrop({ price }: { readonly price: number | null }) {
  return (
    <div className="absolute inset-x-5 top-24 md:inset-x-16 lg:inset-x-auto lg:top-1/2 lg:right-16 lg:w-[44%] lg:-translate-y-1/2">
      <HomeStall price={price} />
    </div>
  );
}

/**
 * Le hero : pleine largeur, la vidéo (ou la photo, ou l’étal) en fond, retournée pour que le sujet soit à droite et le
 * texte sur la partie calme à gauche ; un voile chaud, fort à gauche seulement, garde le texte lisible sans griser
 * l’image ; le texte est ancré en bas à gauche, loin du visage.
 */
export function Hero({ lastPrice, onStart, resume }: HeroProps) {
  const { effective, toggle } = useThemeContext();
  const isDesktop = useIsDesktop();
  return (
    <section className="relative isolate flex min-h-[88svh] items-end overflow-hidden bg-hero pb-16 text-hero-foreground lg:min-h-[92svh] lg:pb-24">
      <MediaSlot
        variant="cover"
        media={LANDING_MEDIA.hero}
        fallback={<StallBackdrop price={lastPrice} />}
        className="[&_video]:-scale-x-100 [&_img]:-scale-x-100"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-hero via-hero/60 via-40% to-transparent lg:bg-gradient-to-r lg:from-hero/95 lg:via-hero/55 lg:via-45% lg:to-transparent"
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-hero/80 to-transparent" />

      {/* Le bouton de thème est dans la barre de site à partir de `lg` (un seul dans la page, L-26). */}
      {!isDesktop && (
        <Reveal beat={BEAT.top} sub={1} className="absolute top-4 right-5 z-10 md:right-8">
          <ThemeButton effective={effective} onToggle={toggle} />
        </Reveal>
      )}

      <Container className="relative grid justify-items-start gap-8 pt-32">
        {resume}
        <HeroTitle
          lines={["Vendez au bon prix.", "Gardez votre marge."]}
          className="max-w-3xl text-5xl leading-[1.08] font-light md:text-6xl lg:text-7xl"
        />
        <Reveal as="p" beat={BEAT.field1} className="max-w-xl text-xl text-hero-foreground/90">
          Entrez ce que vous avez payé : Prix Malin calcule le prix qui couvre vos frais et vous laisse votre gain. Sans
          internet, sans compte.
        </Reveal>
        <Reveal beat={BEAT.field2} className="flex flex-wrap gap-3">
          <CtaButton type="button" icon={ArrowRight} onClick={() => onStart(false)}>
            Calculer un prix
          </CtaButton>
          <CtaButton
            type="button"
            variant="ghost"
            icon={Tag}
            onClick={() => onStart(true)}
            className="bg-hero-foreground/15 text-hero-foreground hover:bg-hero-foreground/25 hover:text-hero-foreground"
          >
            Tester mon prix actuel
          </CtaButton>
        </Reveal>
      </Container>
    </section>
  );
}
