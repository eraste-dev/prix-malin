import { Plus } from "lucide-react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/** Le bouton d'ajout sous un tableau, commun aux dépenses, matières, frais et charges. */
export const ADD_BUTTON = "h-11 w-fit rounded-full px-5 text-base";

interface AddMenuProps {
  readonly label: string;
  /** Les choix proposés, déjà débarrassés de ceux qui sont dans le tableau. */
  readonly options: readonly string[];
  readonly otherLabel: string;
  readonly onPick: (option: string) => void;
  readonly onOther: () => void;
}

/** Un bouton à menu pour les choix courants et, à côté, la saisie libre toujours visible. */
export function AddMenu({ label, options, otherLabel, onPick, onOther }: AddMenuProps) {
  // Après un choix, le curseur va dans la nouvelle ligne : le menu ne doit pas rendre le focus à son bouton.
  const picked = useRef(false);

  function pick(option: string): void {
    picked.current = true;
    onPick(option);
  }

  return (
    <div className="flex flex-wrap gap-2">
      {options.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" className={ADD_BUTTON}>
              <Plus className="size-4" aria-hidden="true" />
              {label}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            className="min-w-64"
            onCloseAutoFocus={(event) => {
              if (picked.current) event.preventDefault();
              picked.current = false;
            }}
          >
            {options.map((option) => (
              <DropdownMenuItem key={option} onSelect={() => pick(option)}>
                {option}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <Button type="button" variant="ghost" onClick={onOther} className={ADD_BUTTON}>
        {otherLabel}
      </Button>
    </div>
  );
}
