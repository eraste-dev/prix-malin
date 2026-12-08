import type { ReactNode } from "react";
import { Link } from "react-router";
import { ACTIVITIES } from "@/core/activity";
import { cn } from "@/lib/utils";
import { LandingSection } from "./LandingSection";

/** Ce que montre l'écran à cette étape : un aperçu dessiné, pas une capture. */
function Preview({ children }: { readonly children: ReactNode }) {
  return (
    <div aria-hidden="true" className="grid h-52 content-center gap-3 rounded-2xl bg-muted p-5">
      {children}
    </div>
  );
}

function ActivityPreview() {
  return (
    <Preview>
      {ACTIVITIES.map((activity) => (
        <span
          key={activity.id}
          className={cn(
            "flex items-center gap-3 rounded-full px-5 py-2.5 text-base",
            activity.id === "making"
              ? "bg-primary text-primary-foreground shadow-md"
              : "bg-card text-muted-foreground",
          )}
        >
          <span
            className={cn(
              "size-3 rounded-full border-2",
              activity.id === "making" ? "border-primary-foreground bg-primary-foreground" : "border-border",
            )}
          />
          {activity.label}
        </span>
      ))}
    </Preview>
  );
}

const NUMBERS = [
  { label: "Coût par bouteille", value: "210 F" },
  { label: "Charges du mois", value: "220 000 F" },
  { label: "Ventes par mois", value: "2 000" },
] as const;

function NumbersPreview() {
  return (
    <Preview>
      {NUMBERS.map(({ label, value }) => (
        <span key={label} className="flex items-baseline justify-between gap-3 rounded-xl bg-card px-4 py-2.5">
          <span className="text-base text-muted-foreground">{label}</span>
          <span className="text-lg font-medium tabular-nums">{value}</span>
        </span>
      ))}
    </Preview>
  );
}

function PricePreview() {
  return (
    <Preview>
      <span className="relative grid gap-1 rounded-2xl bg-card py-4 pr-5 pl-10 shadow-md">
        <span aria-hidden="true" className="absolute top-1/2 left-4 size-2.5 -translate-y-1/2 rounded-full bg-muted" />
        <span className="text-base text-muted-foreground">Prix conseillé</span>
        <span className="text-4xl font-light tabular-nums">450 F</span>
      </span>
      <span className="w-fit rounded-full bg-primary/15 px-4 py-1 text-base font-medium text-primary">
        Votre marge est dedans
      </span>
    </Preview>
  );
}

const STEPS = [
  {
    title: "Dites ce que vous vendez",
    text: "Achat-revente, fabrication ou prestation : les réglages s'adaptent à votre activité.",
    preview: <ActivityPreview />,
  },
  {
    title: "Entrez trois nombres",
    text: "Ce que coûte chaque vente, vos charges du mois, vos ventes par mois.",
    preview: <NumbersPreview />,
  },
  {
    title: "Lisez votre prix",
    text: "Le prix conseillé, ce qu'il contient et ce qu'il vous reste.",
    preview: <PricePreview />,
  },
] as const;

/** Le parcours en trois étapes, chacune avec l'aperçu de ce qu'on voit à l'écran, puis le lien vers l'exemple guidé. */
export function HowItWorks() {
  return (
    <LandingSection title="Comment ça marche" intro="Trois étapes, moins d'une minute.">
      <ol className="grid gap-4 lg:grid-cols-3 lg:gap-6">
        {STEPS.map((step, index) => (
          <li key={step.title} data-scroll-reveal className="grid content-start gap-6 rounded-3xl bg-card p-5 pb-8">
            {step.preview}
            <div className="grid gap-3 px-3">
              <span className="flex items-center gap-3 text-base font-semibold text-primary tabular-nums">
                <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground">
                  {index + 1}
                </span>
                Étape {index + 1}
              </span>
              <h3 className="text-2xl leading-tight font-light">{step.title}</h3>
              <p className="text-muted-foreground">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link
        to="/exemple"
        data-scroll-reveal
        className="inline-flex h-12 w-fit items-center rounded-full bg-foreground px-6 text-base font-medium text-background outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring"
      >
        Voir l'exemple guidé
      </Link>
    </LandingSection>
  );
}
