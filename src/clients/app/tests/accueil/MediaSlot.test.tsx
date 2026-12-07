import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MediaSlot } from "@/features/accueil/landing/MediaSlot";
import { setReducedMotion } from "../motionEnv";

/** Emplacement média de la landing : image, vidéo, ou repli illustré (DESIGN.md « Accueil = landing »). */
const fallback = <p>Repli illustré</p>;

describe("MediaSlot", () => {
  it("sans média, montre le repli", () => {
    render(<MediaSlot fallback={fallback} />);
    expect(screen.getByText("Repli illustré")).toBeInTheDocument();
  });

  it("affiche une image avec son texte alternatif, chargée à la demande", () => {
    render(<MediaSlot media={{ kind: "image", src: "/landing/hero.webp", alt: "Une vendeuse à son étal" }} fallback={fallback} />);
    const image = screen.getByRole("img", { name: "Une vendeuse à son étal" });
    expect(image).toHaveAttribute("src", "/landing/hero.webp");
    expect(image).toHaveAttribute("loading", "lazy");
    expect(screen.queryByText("Repli illustré")).not.toBeInTheDocument();
  });

  it("affiche une vidéo muette en boucle quand le mouvement est autorisé", () => {
    setReducedMotion(false);
    const { container } = render(
      <MediaSlot media={{ kind: "video", src: "/landing/hero.mp4", poster: "/landing/hero.jpg", label: "Le marché" }} fallback={fallback} />,
    );
    const video = container.querySelector("video");
    expect(video).not.toBeNull();
    expect(video).toHaveAttribute("aria-label", "Le marché");
    expect(video!.muted).toBe(true);
    expect(video!.loop).toBe(true);
    expect(video!.autoplay).toBe(true);
    expect(video!.controls).toBe(false);
  });

  it("sous « réduire les animations », la vidéo ne démarre pas seule et offre ses commandes", () => {
    setReducedMotion(true);
    const { container } = render(
      <MediaSlot media={{ kind: "video", src: "/landing/hero.mp4", poster: "/landing/hero.jpg", label: "Le marché" }} fallback={fallback} />,
    );
    const video = container.querySelector("video")!;
    expect(video.autoplay).toBe(false);
    expect(video.controls).toBe(true);
    expect(video).toHaveAttribute("poster", "/landing/hero.jpg");
  });

  it("en couverture, remplit son parent sans coins arrondis (hero pleine largeur)", () => {
    const { container } = render(<MediaSlot variant="cover" fallback={fallback} />);
    expect(container.firstElementChild).toHaveClass("absolute", "inset-0");
    expect(container.firstElementChild).not.toHaveClass("rounded-3xl");
  });
});
