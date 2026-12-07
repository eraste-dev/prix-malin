import { ChevronDown, UserRound } from "lucide-react";
import { Link } from "react-router";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { SoonBadge } from "./SoonBadge";

/** « Mon espace » : un petit menu simple (pas un méga menu) : les Préférences, et le compte annoncé « Bientôt ». */
export function AccountMenu({ tone }: { readonly tone: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex h-11 items-center gap-2 rounded-full px-4 text-base font-medium transition-colors focus-visible:outline-3 focus-visible:outline-ring",
            tone,
          )}
        >
          <UserRound className="size-5" aria-hidden="true" />
          Mon espace
          <ChevronDown className="size-3" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-72">
        <DropdownMenuItem asChild>
          <Link to="/reglages" className="grid gap-0.5 py-2">
            <span className="font-semibold">Préférences</span>
            <span className="text-muted-foreground">Thème, niveau de détail, sauvegarde, vos données.</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem disabled className="grid gap-0.5 py-2">
          <span className="flex items-center gap-2 font-semibold">
            Compte et synchronisation
            <SoonBadge />
          </span>
          <span className="text-muted-foreground">Retrouvez vos prix sur plusieurs appareils.</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
