import { Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import { Link } from "react-router";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Expand } from "@/shared/layout/Disclosure";
import { GridBackdrop } from "./GridBackdrop";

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

interface FaqItemProps {
  readonly question: string;
  readonly answer: string;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
}

function FaqItem({ question, answer, open, onOpenChange }: FaqItemProps) {
  const Icon = open ? Minus : Plus;
  return (
    <Collapsible data-scroll-reveal open={open} onOpenChange={onOpenChange} className="rounded-2xl bg-card">
      <h3>
        <CollapsibleTrigger className="group/faq flex min-h-20 w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-6 py-5 text-left text-lg font-medium outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring lg:px-8">
          {question}
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-full border border-foreground transition-colors group-hover/faq:bg-foreground group-hover/faq:text-background"
          >
            <Icon className="size-4" />
          </span>
        </CollapsibleTrigger>
      </h3>
      <CollapsibleContent>
        <Expand>
          <p className="max-w-prose px-6 pb-6 text-muted-foreground lg:px-8 lg:pr-20">{answer}</p>
        </Expand>
      </CollapsibleContent>
    </Collapsible>
  );
}

/**
 * Quatre questions, réponses courtes et factuelles, une seule ouverte à la fois. À gauche le titre et, au pied de la
 * colonne, le renvoi vers les guides (sur mobile : titre, questions, renvoi).
 */
export function Faq() {
  const headingId = useId();
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <section
      aria-labelledby={headingId}
      className="relative isolate grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-rows-[auto_1fr] lg:gap-x-16"
    >
      <GridBackdrop className="absolute -top-12 -left-4 -z-10 h-96 w-full lg:-left-12 lg:h-[calc(100%+6rem)] lg:w-1/2" />
      <h2 data-scroll-reveal id={headingId} className="text-4xl leading-[1.1] font-light text-balance lg:text-5xl">
        Questions fréquentes
      </h2>
      <div className="grid content-start gap-3 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        {QUESTIONS.map((item, index) => (
          <FaqItem
            key={item.question}
            {...item}
            open={openIndex === index}
            onOpenChange={(open) => setOpenIndex(open ? index : null)}
          />
        ))}
      </div>
      <div data-scroll-reveal className="grid content-start justify-items-start gap-4 lg:col-start-1 lg:self-end">
        <p className="max-w-sm text-muted-foreground">
          Marge, coût de revient, seuil : les guides expliquent chaque mot avec un exemple chiffré.
        </p>
        <Link
          to="/comprendre"
          className="inline-flex h-12 items-center rounded-full bg-foreground px-6 text-base font-medium text-background outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring"
        >
          Lire les guides
        </Link>
      </div>
    </section>
  );
}
