import { useEffect, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { useLocation, useNavigate } from "react-router";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useStores } from "@/data/storeContext";
import { CALCULATE, HOME, LEARN, MY_PRICES, SETTINGS } from "./nav/navItems";
import { OPEN_SHORTCUTS, SHORTCUTS } from "./shortcutList";

const PAGES = [HOME, CALCULATE, MY_PRICES, LEARN, SETTINGS];
const OPTIONS = { enableOnFormTags: true, preventDefault: true } as const;

export function Shortcuts() {
  const stores = useStores();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  // La visite guidée a ses propres données : les raccourcis n'y touchent pas.
  const options = { ...OPTIONS, enabled: pathname !== "/exemple" };

  function create(action: "add" | "addSheet"): void {
    stores.calc.getState()[action]();
    void navigate("/calculer");
    setTimeout(() => document.getElementById("nom")?.focus());
  }

  useHotkeys("alt+n", () => create("add"), options);
  useHotkeys("alt+shift+n", () => create("addSheet"), options);
  useHotkeys("alt+a", () => setOpen((value) => !value), options);
  useHotkeys(
    PAGES.map((_, index) => `alt+${index + 1}`),
    (event) => {
      const page = PAGES[Number(event.code.slice(-1)) - 1];
      if (page) void navigate(page.to);
    },
    options,
  );

  useEffect(() => {
    const show = (): void => setOpen(true);
    window.addEventListener(OPEN_SHORTCUTS, show);
    return () => window.removeEventListener(OPEN_SHORTCUTS, show);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="bottom" className="mx-auto max-h-[90dvh] max-w-xl overflow-y-auto rounded-t-3xl px-5 pt-6 pb-8">
        <SheetHeader className="p-0">
          <SheetTitle className="text-xl font-light">Raccourcis clavier</SheetTitle>
          <SheetDescription>Pour aller plus vite avec un clavier.</SheetDescription>
        </SheetHeader>
        <dl className="mt-4 grid gap-1">
          {SHORTCUTS.map(({ shown, label }) => (
            <div key={shown} className="flex items-center justify-between gap-4 py-1">
              <dt>{label}</dt>
              <dd>
                <kbd className="rounded-lg bg-muted px-3 py-1 font-sans tabular-nums">{shown}</kbd>
              </dd>
            </div>
          ))}
        </dl>
      </SheetContent>
    </Sheet>
  );
}
