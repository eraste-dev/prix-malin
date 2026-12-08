import { BookOpen, Compass, Download, Keyboard, Lock, RotateCcw, Upload } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { OPEN_SHORTCUTS } from "@/app/shortcutList";
import { Switch } from "@/components/ui/switch";
import { DecimalField } from "@/shared/form/DecimalField";
import { PageHeader } from "@/shared/layout/PageHeader";
import { PillChoice } from "@/shared/form/PillChoice";
import { DisclosureToggle, Expand } from "@/shared/layout/Disclosure";
import { SettingsButton, SettingsFile, SettingsGroup, SettingsLink } from "@/features/reglages/components/SettingsRow";
import { ThemeCards } from "@/features/reglages/components/ThemeCards";
import { WipeDialog } from "@/features/reglages/components/WipeDialog";
import { CONTENT_VERSION } from "@/shared/content/comprendre";
import { isStarted } from "@/shared/costs/sheetLabel";
import { MAX_BACKUP_BYTES, backupFileName, buildBackup, importBackup, type ImportReport } from "@/features/reglages/lib/backup";
import { LEVELS } from "@/features/reglages/lib/levels";
import { MAX_VAT_RATE_PCT } from "@/core/model";
import { useCalc, useSettings, useStores } from "@/data/storeContext";
import { wipeAll } from "@/data/stores/index";
import { SETTINGS } from "@/shared/lib/motion";
import { useThemeContext } from "@/shared/theme/themeContext";
import { SCENE_CLEAR, useScene } from "@/shared/lib/useScene";

const plural = (count: number, one: string, many: string): string => `${count} ${count > 1 ? many : one}`;

function describeImport(report: ImportReport): string {
  if (!report.ok) {
    if (report.reason === "NEWER_VERSION") return "Cette sauvegarde vient d'une version plus récente de l'application.";
    if (report.reason === "TOO_LARGE") return "Ce fichier est trop volumineux pour être une sauvegarde Prix Malin.";
    return "Ce fichier n'est pas une sauvegarde Prix Malin.";
  }
  const parts = [`${plural(report.added, "prix importé", "prix importés")}`];
  if (report.skipped > 0) parts.push(plural(report.skipped, "déjà présent", "déjà présents"));
  if (report.bilansAdded > 0) parts.push(plural(report.bilansAdded, "bilan importé", "bilans importés"));
  if (report.rejected > 0) parts.push(plural(report.rejected, "illisible", "illisibles"));
  return `${parts.join(", ")}.`;
}

/** Réglages (E13) : thème, présentation et aides, sauvegarde, confidentialité, à propos, effacement. */
export function ReglagesPage() {
  const stores = useStores();
  const navigate = useNavigate();
  const { theme, choose } = useThemeContext();
  const sheets = useCalc((state) => state.sheets).filter(isStarted);
  const niveau = useSettings((state) => state.niveau);
  const tvaDefaut = useSettings((state) => state.tvaDefaut);
  const rappel = useSettings((state) => state.rappel);
  const [aboutOpen, setAboutOpen] = useState(false);
  const ref = useScene<HTMLDivElement>((_root, part, timeline) => {
    timeline.from(part("group"), {
      y: SETTINGS.risePx,
      opacity: 0,
      duration: SETTINGS.duration,
      stagger: SETTINGS.stagger,
      ease: "power2.out",
      clearProps: SCENE_CLEAR,
    });
  });

  function exportPrices(): void {
    const blob = new Blob([buildBackup(sheets, new Date(), stores.bilans.getState().bilans)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = backupFileName();
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("Sauvegarde exportée");
  }

  async function importPrices(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    if (file === undefined) return;
    // On refuse un fichier démesuré avant même de le lire.
    const report: ImportReport =
      file.size > MAX_BACKUP_BYTES
        ? { ok: false, reason: "TOO_LARGE" }
        : importBackup(stores, await file.text());
    toast(describeImport(report));
    input.value = "";
  }

  function resetTips(): void {
    stores.settings.getState().resetTips();
    toast("Aides réinitialisées");
  }

  function wipe(): void {
    wipeAll(stores);
    toast("Données effacées");
    void navigate("/", { replace: true });
  }

  return (
    <>
      <PageHeader>Préférences</PageHeader>

      <div ref={ref} className="grid gap-12">
        <Block title="Thème" label="Thème">
          <ThemeCards theme={theme} onChange={choose} />
        </Block>

        <Block title="Niveau de détail">
          <PillChoice
            label="Niveau de détail"
            options={LEVELS.map((level) => ({ value: level.value, label: level.label }))}
            value={niveau}
            onChange={(value) => stores.settings.getState().setNiveau(value)}
          />
          <p data-testid="level-help" className="text-muted-foreground">
            {LEVELS.find((level) => level.value === niveau)?.help}
          </p>
        </Block>

        <Block title="TVA">
          <p className="text-muted-foreground">
            Taux proposé quand vous ajoutez la TVA à un prix (de 0 à {MAX_VAT_RATE_PCT} %). Le taux habituel est 18 %.
          </p>
          <DecimalField
            id="vat-default"
            label="Taux de TVA par défaut"
            unit="%"
            showLabel
            value={tvaDefaut}
            onChange={(taux) => stores.settings.getState().setTvaDefaut(taux)}
          />
        </Block>

        <Block title="Présentation et aides">
          <SettingsGroup>
            <SettingsLink to="/exemple" icon={Compass} label="Visite guidée" detail="Un exemple pas à pas, avec le bissap" />
            <SettingsLink to="/bienvenue" icon={BookOpen} label="Revoir la présentation" />
            <SettingsButton
              onClick={resetTips}
              icon={RotateCcw}
              label="Réinitialiser les aides"
              detail="Revoir les conseils déjà fermés"
            />
            <SettingsButton
              onClick={() => window.dispatchEvent(new Event(OPEN_SHORTCUTS))}
              icon={Keyboard}
              label="Raccourcis clavier"
              detail="Alt + A depuis n'importe quel écran"
            />
          </SettingsGroup>
        </Block>

        <Block title="Rappel mensuel">
          <label className="flex items-center justify-between gap-4 rounded-3xl bg-card p-5">
            <span>Me proposer de revoir mes prix à chaque nouveau mois, à l'ouverture de l'application</span>
            <Switch checked={rappel} onCheckedChange={(actif) => stores.settings.getState().setRappel(actif)} />
          </label>
        </Block>

        <Block title="Sauvegarde">
          <p className="text-muted-foreground">
            Gardez une copie de vos feuilles dans un fichier. Il reste sur votre téléphone : l'application ne l'envoie nulle
            part.
          </p>
          <SettingsGroup>
            <SettingsButton
              onClick={exportPrices}
              disabled={sheets.length === 0}
              icon={Download}
              label="Exporter mes feuilles"
              detail={sheets.length === 0 ? "Aucune feuille pour l'instant" : plural(sheets.length, "feuille", "feuilles")}
            />
            <SettingsFile
              accept="application/json,.json"
              onFile={(input) => void importPrices(input)}
              icon={Upload}
              label="Importer un fichier"
            />
          </SettingsGroup>
        </Block>

        <Block title="Confidentialité">
          <div className="flex items-center gap-3 rounded-3xl bg-card p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-muted">
              <Lock className="size-5" aria-hidden="true" />
            </span>
            <p>Tout reste sur votre téléphone. Aucune donnée n'est envoyée par l'application.</p>
          </div>
        </Block>

        <Block title="À propos" label="À propos">
          <DisclosureToggle
            expanded={aboutOpen}
            collapsedLabel="Voir les versions"
            expandedLabel="Masquer les versions"
            onToggle={() => setAboutOpen((open) => !open)}
          />
          {aboutOpen && (
            <Expand>
              <dl className="grid gap-1 rounded-3xl bg-card p-5">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Version de l'application</dt>
                  <dd className="tabular-nums">{__APP_VERSION__}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Version du contenu</dt>
                  <dd className="tabular-nums">{CONTENT_VERSION}</dd>
                </div>
              </dl>
            </Expand>
          )}
        </Block>

        <Block title="Vos données">
          <div className="grid gap-4 rounded-3xl bg-card p-5">
            <p className="text-muted-foreground">
              Efface vos prix, votre brouillon et vos réglages de cet appareil. Impossible à annuler.
            </p>
            <WipeDialog onConfirm={wipe} />
          </div>
        </Block>
      </div>
    </>
  );
}

function Block({ title, label, children }: { readonly title: string; readonly label?: string; readonly children: ReactNode }) {
  return (
    <section aria-label={label ?? title} data-part="group" className="grid gap-3">
      <h2 className="text-xl font-light">{title}</h2>
      {children}
    </section>
  );
}
