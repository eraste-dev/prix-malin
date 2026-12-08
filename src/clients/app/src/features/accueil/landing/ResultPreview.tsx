import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { MousePointer2, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { newCalcul, type Calcul } from "@/core/model";
import { computeOutcome } from "@/core/outcome";
import { ResultCard } from "@/features/calculer/components/ResultCard";
import { cn } from "@/lib/utils";
import { LIVE_EXAMPLE, motionAllowed } from "@/shared/lib/motion";
import { LandingSection } from "./LandingSection";
import { Avatar } from "./Avatar";
import type { AvatarPhase } from "./avatarPhase";

gsap.registerPlugin(useGSAP);

interface Sample {
  readonly label: string;
  readonly calcul: Calcul;
}

function sample(label: string, calcul: Calcul): Sample {
  return { label, calcul };
}

/** Trois activités réelles ; le premier est le bissap de docs/03 : 210 F de coûts, 220 000 F de charges, 2 000 ventes, soit 450 F. */
const SAMPLES: readonly Sample[] = [
  sample("Jus de bissap", {
    ...newCalcul("making"),
    nom: "Jus de bissap",
    unite: "bouteille",
    coutDirect: { pertePct: 0, mode: "total", total: 210, lignes: [] },
    chargesFixes: { mode: "total", total: 220000, lignes: [], source: "propre" },
    volume: 2000,
  }),
  sample("Pagnes", {
    ...newCalcul("resale"),
    nom: "Pagne wax",
    unite: "pagne",
    coutDirect: { pertePct: 0, mode: "total", total: 4500, lignes: [] },
    chargesFixes: { mode: "total", total: 90000, lignes: [], source: "propre" },
    volume: 60,
  }),
  sample("Coiffure", {
    ...newCalcul("service"),
    nom: "Tresses",
    unite: "coiffure",
    coutDirect: { pertePct: 0, mode: "total", total: 1500, lignes: [] },
    chargesFixes: { mode: "total", total: 80000, lignes: [], source: "propre" },
    volume: 100,
  }),
].filter((item) => "data" in computeOutcome(item.calcul));

const francs = (value: number | null): string => `${(value ?? 0).toLocaleString("fr-FR")} F`;
const plain = (value: number | null): string => (value ?? 0).toLocaleString("fr-FR");

interface FieldSpec {
  readonly label: string;
  readonly text: string;
}

/** Les trois champs de la fausse saisie, avec ce qui s’y « tape ». */
function fieldsOf(calcul: Calcul): readonly FieldSpec[] {
  return [
    { label: `Coût par ${calcul.unite}`, text: plain(calcul.coutDirect.total) },
    { label: "Charges du mois", text: plain(calcul.chargesFixes.total) },
    { label: "Ventes par mois", text: plain(calcul.volume) },
  ];
}

/** Un faux champ : rien n’est saisissable, c’est un décor animé (donc masqué aux lecteurs d’écran). */
function FakeField({ spec, still }: { readonly spec: FieldSpec; readonly still: boolean }) {
  return (
    <div
      data-field
      className="group/field flex items-center justify-between gap-3 rounded-xl bg-muted px-4 py-3 ring-2 ring-transparent transition-shadow data-[active=true]:bg-card data-[active=true]:ring-primary"
    >
      <span className="text-base text-muted-foreground">{spec.label}</span>
      <span className="flex items-center text-lg font-medium tabular-nums">
        <span data-typed>{still ? spec.text : ""}</span>
        <span aria-hidden="true" className="ml-0.5 hidden h-5 w-px animate-pulse bg-foreground group-data-[active=true]/field:block" />
      </span>
    </div>
  );
}

/**
 * Un exemple qui vit, comme si quelqu’un le remplissait : un curseur (faux) va de champ en champ, « tape » les trois
 * nombres, puis la vraie carte résultat, calculée par le moteur, s’éclaire ; ensuite l’exemple suivant recommence,
 * sans fin. Rien n’est saisissable. Il s’arrête au survol, au focus et avec le bouton pause (WCAG 2.2.2), et ne bouge
 * pas sous « réduire les animations » (champs remplis, carte visible ; les pastilles permettent de choisir).
 */
function LiveExample({ onPhase }: { readonly onPhase: (phase: AvatarPhase) => void }) {
  const [index, setIndex] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const canMove = motionAllowed();
  const running = canMove && !userPaused && !hovered && !focused;

  const rootRef = useRef<HTMLDivElement>(null);
  const script = useRef<gsap.core.Timeline | null>(null);
  const runningNow = useRef(running);
  runningNow.current = running;
  const phaseNow = useRef(onPhase);
  phaseNow.current = onPhase;

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!canMove || root === null) return;
      const form = root.querySelector<HTMLElement>("[data-form]");
      const cursor = root.querySelector<HTMLElement>("[data-cursor]");
      const result = root.querySelector<HTMLElement>("[data-result]");
      const fieldEls = [...root.querySelectorAll<HTMLElement>("[data-field]")];
      const current = SAMPLES[index];
      if (form === null || cursor === null || result === null || current === undefined) return;
      const texts = fieldsOf(current.calcul).map((field) => field.text);

      gsap.set(result, { opacity: LIVE_EXAMPLE.dimmedOpacity });
      gsap.set(cursor, { opacity: 0, x: form.clientWidth * 0.9, y: form.clientHeight + 24 });

      const timeline = gsap.timeline({
        paused: !runningNow.current,
        onComplete: () => setIndex((value) => (value + 1) % SAMPLES.length),
      });
      timeline.add(() => phaseNow.current("typing")).to(cursor, { opacity: 1, duration: 0.2 });
      fieldEls.forEach((field, position) => {
        const typed = field.querySelector<HTMLElement>("[data-typed]");
        const text = texts[position] ?? "";
        if (typed === null) return;
        const typing = { count: 0 };
        const formBox = form.getBoundingClientRect();
        const box = field.getBoundingClientRect();
        timeline
          .to(cursor, { x: box.left - formBox.left + box.width * 0.72, y: box.top - formBox.top + box.height * 0.55, duration: LIVE_EXAMPLE.moveSeconds, ease: "power2.inOut" })
          .to(cursor, { scale: 0.8, duration: 0.09, yoyo: true, repeat: 1 })
          .add(() => field.setAttribute("data-active", "true"))
          .to(typing, {
            count: text.length,
            snap: { count: 1 },
            duration: LIVE_EXAMPLE.typeSecondsPerChar * text.length,
            ease: "none",
            onUpdate: () => {
              typed.textContent = text.slice(0, typing.count);
            },
          })
          .add(() => field.setAttribute("data-active", "false"), "+=0.15");
      });
      timeline
        .to(cursor, { opacity: 0, duration: 0.3 })
        .add(() => phaseNow.current("result"))
        .to(result, { opacity: 1, duration: LIVE_EXAMPLE.revealSeconds, ease: "power2.out" })
        .to({}, { duration: LIVE_EXAMPLE.holdSeconds });
      script.current = timeline;
    },
    { scope: rootRef, dependencies: [index, canMove] },
  );

  useEffect(() => {
    script.current?.paused(!running);
  }, [running]);

  const current = SAMPLES[index];
  if (current === undefined) return null;
  const outcome = computeOutcome(current.calcul);
  if (!("data" in outcome)) return null;
  const { calcul } = current;

  return (
    <div
      ref={rootRef}
      data-scroll-reveal
      role="group"
      aria-label="Exemples de prix"
      className="grid gap-4 lg:col-start-2 lg:row-span-3 lg:row-start-1"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <div className="flex flex-wrap items-center gap-2">
        {SAMPLES.map((item, position) => (
          <button
            key={item.label}
            type="button"
            aria-pressed={position === index}
            onClick={() => setIndex(position)}
            className={cn(
              "h-11 rounded-full px-5 text-base font-medium outline-offset-4 transition-colors focus-visible:outline-3 focus-visible:outline-ring",
              position === index ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
        {canMove && (
          <button
            type="button"
            aria-label={userPaused ? "Reprendre les exemples" : "Mettre les exemples en pause"}
            onClick={() => setUserPaused((paused) => !paused)}
            className="ml-auto grid size-11 place-items-center rounded-full bg-muted text-muted-foreground outline-offset-4 hover:text-foreground focus-visible:outline-3 focus-visible:outline-ring"
          >
            {userPaused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
          </button>
        )}
      </div>

      <div key={index} className="grid gap-4">
        <div data-form aria-hidden="true" className="group relative grid gap-2 rounded-3xl bg-card p-3">
          {fieldsOf(calcul).map((spec) => (
            <FakeField key={spec.label} spec={spec} still={!canMove} />
          ))}
          {canMove && (
            <MousePointer2
              data-cursor
              className="pointer-events-none absolute top-0 left-0 z-10 size-7 fill-foreground text-background drop-shadow-md"
            />
          )}
        </div>
        <div data-result className="grid gap-4">
          <ResultCard result={outcome} calcul={calcul} />
          <p className="text-muted-foreground">
            {calcul.nom} : {francs(calcul.coutDirect.total)} de coûts par {calcul.unite}, {francs(calcul.chargesFixes.total)} de
            charges par mois, {plain(calcul.volume)} ventes.
          </p>
        </div>
      </div>
    </div>
  );
}

/** La vraie carte résultat, calculée par le moteur sur des exemples qui défilent, pas une maquette dessinée à la main. */
export function ResultPreview() {
  const [phase, setPhase] = useState<AvatarPhase>("idle");
  if (SAMPLES.length === 0) return null;
  return (
    <LandingSection
      title="Un prix, et pourquoi"
      intro="Chaque prix s'explique : ce que coûte la vente, votre part des charges, les frais de paiement et ce qui vous reste."
      className="lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[auto_1fr_auto] lg:gap-x-16"
    >
      <LiveExample onPhase={setPhase} />
      <div data-scroll-reveal className="grid place-items-center lg:col-start-1 lg:row-start-2 lg:place-items-start">
        <Avatar phase={phase} />
      </div>
      <Link
        to="/exemple"
        className="inline-flex min-h-11 w-fit items-center rounded-md underline underline-offset-4 outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring lg:col-start-1 lg:row-start-3 lg:self-end"
      >
        Voir l'exemple guidé pas à pas
      </Link>
    </LandingSection>
  );
}
