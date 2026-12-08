import { PageHeader } from "@/shared/layout/PageHeader";

/** Page d'attente de « Comparer » : dit le principe et les garanties, sans formulaire tant que la fonction n'existe pas. */
export function ComparerPage() {
  return (
    <section className="grid max-w-2xl gap-4">
      <PageHeader>Comparer</PageHeader>
      <p className="text-lg">
        Bientôt, vous pourrez situer votre prix parmi ceux d'autres commerçants qui vendent la même chose.
      </p>
      <p className="text-muted-foreground">
        Ce partage se fera seulement avec votre accord. Seul votre prix de vente est partagé, jamais vos coûts ni votre marge.
      </p>
    </section>
  );
}
