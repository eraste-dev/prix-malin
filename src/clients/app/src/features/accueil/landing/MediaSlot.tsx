import { Pause, Play } from "lucide-react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { motionAllowed } from "@/shared/lib/motion";

export interface ImageMedia {
  readonly kind: "image";
  readonly src: string;
  /** Décrit ce que montre la photo (jamais « image de… »). */
  readonly alt: string;
}

export interface VideoMedia {
  readonly kind: "video";
  readonly src: string;
  /** Même vidéo en WebM, essayée en premier (plus légère) ; `src` (MP4) reste le repli. */
  readonly webm?: string;
  /** Image affichée avant la lecture ; sans elle, le navigateur montre la première image de la vidéo. */
  readonly poster?: string;
  /** Nom accessible de la vidéo. */
  readonly label: string;
}

export type LandingMedia = ImageMedia | VideoMedia;

interface MediaSlotProps {
  /** Le média fourni ; sans lui, le repli illustré prend la place. */
  readonly media?: LandingMedia | undefined;
  readonly fallback: ReactNode;
  readonly className?: string;
  /** `card` : visuel arrondi dans la page ; `cover` : remplit son parent (fond de hero pleine largeur). */
  readonly variant?: "card" | "cover";
}

/**
 * Emplacement d'un visuel de la landing : photo, vidéo ou, à défaut, une illustration (jamais une boîte vide).
 * La vidéo est muette et en boucle ; sous « réduire les animations » elle ne démarre pas seule et montre ses commandes.
 */
export function MediaSlot({ media, fallback, className, variant = "card" }: MediaSlotProps) {
  return (
    <div
      className={cn(
        variant === "cover"
          ? "absolute inset-0 overflow-hidden"
          : "relative grid place-items-center overflow-hidden rounded-3xl bg-muted",
        className,
      )}
    >
      {media === undefined ? fallback : <Media media={media} />}
    </div>
  );
}

function Media({ media }: { readonly media: LandingMedia }) {
  if (media.kind === "image") {
    return <img src={media.src} alt={media.alt} loading="lazy" decoding="async" className="size-full object-cover" />;
  }
  return <Video media={media} />;
}

/** La vidéo en boucle a son bouton pause (WCAG 2.2.2). */
function Video({ media }: { readonly media: VideoMedia }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const animate = motionAllowed();

  function toggle(): void {
    const video = ref.current;
    if (video === null) return;
    if (paused) void video.play();
    else video.pause();
    setPaused(!paused);
  }

  return (
    <>
    <video
      ref={ref}
      poster={media.poster}
      aria-label={media.label}
      muted
      loop
      playsInline
      autoPlay={animate}
      controls={!animate}
      preload="metadata"
      className="size-full object-cover"
    >
      {media.webm !== undefined && <source src={media.webm} type="video/webm" />}
      <source src={media.src} type="video/mp4" />
    </video>
    {animate && (
      <button
        type="button"
        aria-label={paused ? "Relancer la vidéo" : "Mettre la vidéo en pause"}
        onClick={toggle}
        className="absolute right-5 bottom-4 z-10 grid size-11 cursor-pointer place-items-center rounded-full bg-hero/70 text-hero-foreground focus-visible:outline-3 focus-visible:outline-ring"
      >
        {paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
      </button>
    )}
    </>
  );
}
