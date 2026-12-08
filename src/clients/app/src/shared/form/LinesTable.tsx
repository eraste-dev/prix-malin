import { Lightbulb, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export interface LineRow {
  readonly key: string;
  /** Nom de la ligne, pour la case à cocher. */
  readonly name: string;
  /** Supprime la ligne : sert à la suppression groupée. */
  readonly onRemove: () => void;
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

/**
 * Lignes de saisie en tableau (DESIGN.md « Lignes de détail »). La largeur du bloc décide (requête de conteneur) :
 * sous 36 rem chaque ligne devient une fiche, la première colonne sur toute la largeur, les autres libellées.
 */
/** Bande des actions sous un tableau : teintée et sans bordure pleine, pour ne pas la confondre avec une ligne. */
export const LINES_ACTIONS =
  "flex flex-wrap items-center gap-2 rounded-2xl bg-muted p-2 [&>button]:border [&>button]:border-border [&>button]:bg-card [&>button]:px-3 [&>button]:font-medium [&>button]:text-foreground";

export function LinesTable({ label, columns, rows, tip }: LinesTableProps) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  if (rows.length === 0) return null;

  const chosen = rows.filter((row) => selected.has(row.key));
  const all = chosen.length === rows.length;
  const toggle = (key: string, checked: boolean): void =>
    setSelected((current) => new Set(checked ? [...current, key] : [...current].filter((item) => item !== key)));
  const toggleAll = (): void => setSelected(new Set(all ? [] : rows.map((row) => row.key)));
  const removeChosen = (): void => {
    chosen.forEach((row) => row.onRemove());
    setSelected(new Set());
  };
  const count = `${chosen.length} ligne${chosen.length > 1 ? "s" : ""}`;
  return (
    <div className="@container overflow-hidden rounded-2xl border border-border [&_input]:border-0 [&_input]:bg-transparent [&_input]:px-2 [&_input]:shadow-none [&_input:focus]:bg-muted [&_input+span]:right-2">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4 border-b border-border pr-2">
        <label className="flex min-h-11 cursor-pointer items-center gap-3 px-4 text-sm text-muted-foreground">
          <Checkbox className="size-5" checked={all ? true : chosen.length > 0 ? "indeterminate" : false} onCheckedChange={toggleAll} />
          Tout sélectionner
        </label>
        {chosen.length > 0 && (
          <Button type="button" variant="ghost" onClick={() => setConfirming(true)} className="h-11 rounded-md px-2 text-base text-primary hover:text-primary">
            <Trash2 className="size-4" aria-hidden="true" />
            Supprimer {count}
          </Button>
        )}
      </div>
      <Table aria-label={label} className="block text-base @xl:table">
        <TableHeader className="hidden bg-muted @xl:table-header-group [&_th]:border-r [&_th]:border-border [&_th:last-child]:border-r-0">
          <TableRow className="hover:bg-transparent">
            <TableHead className="w-12">
              <span className="sr-only">Sélection</span>
            </TableHead>
            {columns.map((column) => (
              <TableHead key={column} className="px-4 text-sm font-normal text-muted-foreground">{column}</TableHead>
            ))}
            <TableHead className="w-11">
              <span className="sr-only">Supprimer</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="block @xl:table-row-group">
          {rows.map((row) => (
            <TableRow key={row.key} className="relative grid grid-cols-2 gap-x-3 p-2 hover:bg-transparent @xl:table-row @xl:p-0 @xl:[&>td]:border-r @xl:[&>td]:border-border @xl:[&>td:last-child]:border-r-0">
              <TableCell className="absolute top-2 left-0 flex size-12 items-center justify-center @xl:static @xl:table-cell @xl:size-auto @xl:px-4">
                <Checkbox className="size-5" aria-label={`Sélectionner ${row.name}`} checked={selected.has(row.key)} onCheckedChange={(checked) => toggle(row.key, checked === true)} />
              </TableCell>
              {row.cells.map((cell, position) => (
                <TableCell
                  key={columns[position]}
                  className={cn("block min-w-0 whitespace-normal @xl:table-cell", position === 0 && "col-span-2 pr-14 pl-12 @xl:px-2")}
                >
                  {position > 0 && (
                    <span aria-hidden="true" className="mb-1 block text-sm text-muted-foreground @xl:hidden">{columns[position]}</span>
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
        <p className="flex items-start gap-2 border-t border-border px-4 py-3 text-sm text-muted-foreground">
          <Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {tip}
        </p>
      )}
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer {count} ?</AlertDialogTitle>
            <AlertDialogDescription>Les montants saisis sur ces lignes seront perdus.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={removeChosen}>Supprimer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
