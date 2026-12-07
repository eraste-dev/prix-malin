import { useState } from "react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { DisclosureChevron } from "@/shared/layout/Disclosure";
import { LandingSection } from "./LandingSection";

const QUESTIONS = [
  {
    question: "Est-ce que ça marche sans internet ?",
    answer:
      "Oui. Les calculs se font sur votre téléphone : une fois l'application ouverte, vous pouvez calculer sans réseau.",
  },
  {
    question: "Mes prix sont-ils envoyés quelque part ?",
    answer: "Non. Vos prix, vos coûts et vos charges restent sur votre téléphone. Aucun compte n'est demandé.",
  },
  {
    question: "Comment la marge est-elle calculée ?",
    answer:
      "C'est une part du prix de vente, pas du coût : une marge de 25 % veut dire que 25 % de ce que paie le client vous reste.",
  },
  {
    question: "Et les frais de Mobile Money ?",
    answer:
      "Vous choisissez 0 % (espèces) ou 1 % (Mobile Money) : ces frais sont calculés sur le prix hors taxes et comptés dans le prix, pour ne pas manger votre marge.",
  },
] as const;

function FaqItem({ question, answer }: { readonly question: string; readonly answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="rounded-3xl bg-card">
      <CollapsibleTrigger className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-3xl px-6 py-3 text-left text-lg font-semibold outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring">
        {question}
        <DisclosureChevron open={open} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <p className="px-6 pb-6 text-muted-foreground">{answer}</p>
      </CollapsibleContent>
    </Collapsible>
  );
}

/** Quatre questions, réponses courtes et factuelles. */
export function Faq() {
  return (
    <LandingSection title="Questions fréquentes" className="lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-x-16">
      <div className="grid gap-3">
        {QUESTIONS.map((item) => (
          <FaqItem key={item.question} {...item} />
        ))}
      </div>
    </LandingSection>
  );
}
