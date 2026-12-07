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
  const animate = motionAllowed();
  return (
    <video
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
  );
}
