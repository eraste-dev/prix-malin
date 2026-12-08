import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AVATAR, motionAllowed } from "@/shared/lib/motion";
import { BUBBLES, POKES, type AvatarPhase } from "./avatarPhase";

/** three.js n'est téléchargé qu'ici, quand l'avatar approche de l'écran : le reste de l'accueil ne le voit pas. */
const Avatar3D = lazy(() => import("./Avatar3D"));

/** Un échec de téléchargement (hors ligne, pas de WebGL) ne doit jamais faire tomber la page : on n'affiche rien. */
class AvatarBoundary extends Component<{ readonly children: ReactNode; readonly onFailure: () => void }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }
  override componentDidCatch(): void {
    this.props.onFailure();
  }
  override render(): ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return canvas.getContext("webgl2") !== null || canvas.getContext("webgl") !== null;
  } catch {
    return false;
  }
}

/**
 * L'avatar de « Un prix, et pourquoi » : un personnage 3D qui suit le pointeur et commente la démo (voir `Avatar3D`).
 * Décoratif (masqué aux lecteurs d'écran). Absent sous « réduire les animations », sans WebGL, ou si le modèle ne charge
 * pas : la colonne reste simplement vide, la page marche pareil.
 */
export function Avatar({ phase }: { readonly phase: AvatarPhase }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pokes, setPokes] = useState(0);
  const [poke, setPoke] = useState<string | null>(null);
  const supported = useRef(motionAllowed() && hasWebGl());
  const onFailure = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const host = hostRef.current;
    if (!supported.current || host === null) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting === true) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (poke === null) return undefined;
    const timer = window.setTimeout(() => setPoke(null), AVATAR.bubbleSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [poke]);

  if (!supported.current || failed) return null;
  const bubble = poke ?? BUBBLES[phase];

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="relative aspect-[3/4] w-56 select-none lg:w-72"
      onPointerDown={() => {
        setPoke(POKES[pokes % POKES.length] ?? null);
        setPokes((value) => value + 1);
      }}
    >
      {near && (
        <AvatarBoundary onFailure={onFailure}>
          <Suspense fallback={null}>
            <Avatar3D phase={phase} pokes={pokes} onFailure={onFailure} />
          </Suspense>
        </AvatarBoundary>
      )}
      <p key={bubble} className="absolute top-2 left-full z-10 -ml-10 w-44 rounded-2xl rounded-bl-sm bg-card px-4 py-2 text-base shadow-lg">
        {bubble}
      </p>
    </div>
  );
}
