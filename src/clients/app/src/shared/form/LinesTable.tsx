import { Lightbulb } from "lucide-react";
import type { ReactNode } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface LineRow {
  readonly key: string;
  /** Une cellule par colonne, dans l'ordre. */
  readonly cells: readonly ReactNode[];
  /** Bouton de suppression, s'il y en a un pour cette ligne. */
  readonly action?: ReactNode | undefined;
}

interface LinesTableProps {
  readonly label: string;
  readonly columns: readonly string[];
  readonly rows: readonly LineRow[];
  /** Une phrase d'aide sous le tableau. */
  readonly tip?: string;
}

/** Bande des actions sous un tableau : teintée et sans bordure pleine, pour ne pas la confondre avec une ligne. */
export const LINES_ACTIONS =
  "flex flex-wrap items-center gap-2 rounded-2xl bg-muted p-2 [&>button]:border [&>button]:border-border [&>button]:bg-card [&>button]:px-3 [&>button]:font-medium [&>button]:text-foreground";

/**
 * Lignes de saisie en tableau (DESIGN.md « Lignes de détail »). La largeur du bloc décide (requête de conteneur) :
 * sous 36 rem chaque ligne devient une fiche, la première colonne sur toute la largeur, les autres libellées.
 */
export function LinesTable({ label, columns, rows, tip }: LinesTableProps) {
  if (rows.length === 0) return null;

  return (
    <div className="@container overflow-hidden rounded-2xl border border-border [&_input]:border-0 [&_input]:bg-transparent [&_input]:px-2 [&_input]:shadow-none [&_input:focus]:bg-muted [&_input+span]:right-2">
      <Table aria-label={label} className="block text-base @xl:table">
        <TableHeader className="hidden bg-muted @xl:table-header-group [&_th]:border-r [&_th]:border-border [&_th:last-child]:border-r-0">
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHead key={column} className="px-4 text-base font-normal text-muted-foreground">{column}</TableHead>
            ))}
            <TableHead className="w-11">
              <span className="sr-only">Supprimer</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="block @xl:table-row-group">
          {rows.map((row) => (
            <TableRow key={row.key} className="relative grid grid-cols-2 gap-x-3 p-2 hover:bg-transparent @xl:table-row @xl:p-0 @xl:[&>td]:border-r @xl:[&>td]:border-border @xl:[&>td:last-child]:border-r-0">
              {row.cells.map((cell, position) => (
                <TableCell
                  key={columns[position]}
                  className={cn("block min-w-0 whitespace-normal @xl:table-cell", position === 0 && "col-span-2 pr-14 @xl:px-2")}
                >
                  {position > 0 && (
                    <span aria-hidden="true" className="mb-1 block text-base text-muted-foreground @xl:hidden">{columns[position]}</span>
                  )}
                  {cell}
                </TableCell>
              ))}
              <TableCell className="absolute top-2 right-2 @xl:static @xl:table-cell">{row.action}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {tip !== undefined && (
        <p className="flex items-start gap-2 border-t border-border px-4 py-3 text-base text-muted-foreground">
          <Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {tip}
        </p>
      )}
    </div>
  );
}
