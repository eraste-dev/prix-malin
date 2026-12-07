import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ActivityChoice } from "../components/ActivityChoice";
import { AdjustPanel } from "../components/AdjustPanel";
import { AmountField } from "../components/AmountField";
import { ChangeActivityDialog } from "../components/ChangeActivityDialog";
import { ChargeLines } from "../components/ChargeLines";
import { DisclosureToggle, Expand, FieldHeader } from "../components/Disclosure";
import { CostLines } from "../components/CostLines";
import { HelpButton } from "../components/HelpButton";
import { LockedHint } from "../components/LockedHint";
import { PageHeader } from "../components/PageHeader";
import { RemunerationReminder } from "../components/RemunerationReminder";
import { RawMaterials } from "../components/RawMaterials";
import { VariableFees } from "../components/VariableFees";
import { ProjectionPanel } from "../components/ProjectionPanel";
import { ManagementPanel } from "../components/ManagementPanel";
import { ResultCard } from "../components/ResultCard";
import { SaveSheet } from "../components/SaveSheet";
import { Segmented } from "../components/Segmented";
import { ShareSheet } from "../components/ShareSheet";
import { Step } from "../components/Step";
import { StepRail } from "../components/StepRail";
import { TextField } from "../components/TextField";
import { TextAction } from "../components/TextAction";
import { Tip } from "../components/Tip";
import { formatAmount, formatMoney } from "../lib/amount";
import { chargePresetsFor, REMUNERATION_LABEL } from "../lib/charges";
import { chargesTotalOf, directTotalOf, feesPerSaleOf, materialsTotalOf, type ResultMode } from "../lib/model";
import { BEAT } from "../lib/motion";
import { computeOutcome, type OutcomeResult } from "../lib/outcome";
import { buildSummary, defaultPriceName } from "../lib/share";
import { pinnedPercent, withSharedCharges, type ShareProduct } from "../lib/shared";
import { computeStepStatuses, describeSteps, STEP_TITLES } from "../lib/steps";
import { useActivityCharges, useCalc, usePrices, useSettings, useStores } from "../lib/storeContext";
import { sharedTotalOf } from "../lib/stores";
import { useActivity } from "../lib/useActivity";

const RESULT_MODES = [
  { value: "conseille", label: "Prix conseillé" },
  { value: "monPrix", label: "Mon prix" },
] as const;

/** Écran Calculer : un stepper vertical fixe, de « Que vendez-vous ? » jusqu'au prix et à ses réglages. */
export function CalculerPage() {
  const stores = useStores();
  const navigate = useNavigate();
  const calcul = useCalc((state) => state.calcul);
  const linkedPriceId = useCalc((state) => state.linkedPriceId);
  const niveau = useSettings((state) => state.niveau);
  const canUpdate = usePrices((state) => state.prices.some((price) => price.id === linkedPriceId));
  const actions = stores.calc.getState();
  const [focusId, setFocusId] = useState<string | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const { activity, pending, requestChange, confirmChange, cancelChange } = useActivity();

  // Charges partagées (E10) : si elles viennent de l'activité, le moteur reçoit la part de ce produit.
  const sharedTotal = useActivityCharges((state) => sharedTotalOf(state.charges));
  const prices = usePrices((state) => state.prices);
  const percents = useActivityCharges((state) => state.percents);
  const others = useMemo<readonly ShareProduct[]>(
    () =>
      prices
        .filter((price) => price.id !== linkedPriceId)
        .map((price) => ({ volume: price.calcul.volume, percent: pinnedPercent(percents, price.id) })),
    [prices, linkedPriceId, percents],
  );
  const ownPercent = pinnedPercent(percents, linkedPriceId);
  const effective = useMemo(
    () => withSharedCharges(calcul, sharedTotal, others, ownPercent),
    [calcul, sharedTotal, others, ownPercent],
  );

  const outcome = useMemo(() => computeOutcome(effective), [effective]);
  // Les étapes se débloquent quand un prix est calculable, quel que soit le mode affiché.
  const baseline = useMemo(
    () => (effective.modeResultat === "conseille" ? outcome : computeOutcome({ ...effective, modeResultat: "conseille" })),
    [effective, outcome],
  );
  const cost = directTotalOf(effective);
  const fixed = chargesTotalOf(effective);
  const result = "data" in outcome ? outcome : null;
  const unlocked = "data" in baseline;

  const statuses = computeStepStatuses({ hasCost: cost !== null, hasResult: unlocked });
  const summaries = describeSteps({
    activityLabel: activity.label,
    cost,
    fixed,
    volume: calcul.volume,
    price: "data" in baseline ? baseline.data.priceExclVat : null,
    marginPct: calcul.marge,
    feePct: calcul.frais,
  });

  const { coutDirect, chargesFixes } = calcul;
  const hasRemuneration = chargesFixes.lignes.some((line) => line.label === REMUNERATION_LABEL);
  const showReminder =
    fixed !== null && !calcul.remunerationRappelVu && !hasRemuneration && chargesFixes.source === "propre";
  const sharedMode = sharedTotal > 0 && chargesFixes.source === "activite";
  const sharedLink =
    sharedTotal > 0 && !sharedMode ? (
      <TextAction onClick={() => actions.setChargesSource("activite")}>Utiliser mes charges partagées</TextAction>
    ) : null;
  const sharedBlock = (
    <div className="grid gap-4">
      <p className="text-base font-semibold">Charges fixes du mois</p>
      <p className="flex flex-wrap justify-between gap-x-4 gap-y-1">
        <span>Votre part des charges partagées</span>
        {calcul.volume === null ? (
          <span className="text-muted-foreground">Indiquez vos ventes par mois</span>
        ) : (
          <span data-testid="shared-share" className="font-semibold tabular-nums">
            {formatAmount(fixed ?? 0)} F par mois
          </span>
        )}
      </p>
      <div className="flex flex-wrap gap-x-6">
        <Link
          to="/activite"
          className="inline-flex min-h-11 w-fit items-center rounded-md text-muted-foreground underline underline-offset-4 outline-offset-4 focus-visible:outline-3 focus-visible:outline-ring"
        >
          Modifier mes charges partagées
        </Link>
        <TextAction onClick={() => actions.setChargesSource("propre")}>Saisir mes propres charges</TextAction>
      </div>
    </div>
  );
  const fixedPerUnit = fixed !== null && calcul.volume !== null ? fixed / calcul.volume : null;
  const message = "message" in outcome ? outcome.message : "";

  function addCostLine(label?: string): void {
    setFocusId(actions.addCostLine(label === undefined ? {} : { label }));
  }

  function togglePreset(label: string): void {
    const id = actions.toggleChargePreset(label);
    if (id !== null) setFocusId(id);
  }

  /** « L'ajouter » : passe en détail et ajoute « Ma rémunération », curseur sur son montant. */
  function addRemuneration(): void {
    actions.setChargesMode("detail");
    if (!hasRemuneration) togglePreset(REMUNERATION_LABEL);
    actions.dismissRemunerationReminder();
  }

  const snapshotOf = (r: OutcomeResult) => ({
    prixConseille: r.data.customerPrice,
    coutDeRevient: r.data.fullCost,
    verdict: r.verdict,
  });

  function savePrice(name: string): void {
    if (result === null) return;
    actions.setNom(name);
    const id = stores.prices.getState().save({ ...effective, nom: name }, snapshotOf(result), name);
    actions.linkTo(id);
    toast("Prix enregistré", {
      description: "Retrouvez-le dans Mes prix.",
      action: { label: "Voir", onClick: () => void navigate("/prix") },
    });
  }

  function updatePrice(name: string): void {
    if (result === null || linkedPriceId === null) return;
    actions.setNom(name);
    stores.prices.getState().update(linkedPriceId, { ...effective, nom: name }, snapshotOf(result), name);
    toast("Prix mis à jour", { action: { label: "Voir", onClick: () => void navigate("/prix") } });
  }

  const costHelp = <HelpButton term="cout-direct" />;
  const chargesHelp = <HelpButton term="charges-fixes" />;
  return (
    <>
      <PageHeader>Calculer un prix</PageHeader>

      <div className="grid grid-cols-[2.75rem_minmax(0,1fr)] gap-x-3">
        <StepRail titles={STEP_TITLES} statuses={statuses} summaries={summaries} />
        {/* Colonne réservée : le rail est en position fixe, hors du flux. */}
        <div aria-hidden="true" />
        {/* À partir de `lg` : deux zones côte à côte (docs/16 « Étendue », RSP-02) — saisies à gauche, résultat collé à droite. */}
        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start lg:gap-x-8 lg:gap-y-12">
          <Step
            stepKey="type"
            title={STEP_TITLES.type}
            status={statuses.type}
            beat={BEAT.title}
            className="lg:col-start-1 lg:row-start-1"
          >
            <ActivityChoice value={activity.id} onChange={requestChange} />
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                id="nom"
                label="Nom (facultatif)"
                placeholder="ex. Jus de bissap"
                value={calcul.nom}
                onChange={actions.setNom}
              />
              <TextField
                id="unite"
                label="Vendu par"
                placeholder="ex. bouteille"
                maxLength={40}
                value={calcul.unite}
                onChange={actions.setUnite}
              />
            </div>
          </Step>

          <Step
            stepKey="numbers"
            title={STEP_TITLES.numbers}
            status={statuses.numbers}
            beat={BEAT.field1}
            className="lg:col-start-1 lg:row-start-2"
          >
            <Card className="gap-8 rounded-3xl border-0 p-8 shadow-none">
              <form
                aria-label="Vos trois questions"
                onSubmit={(event) => event.preventDefault()}
                className="grid gap-8"
              >
                <div className="grid gap-4">
                  {coutDirect.mode === "total" ? (
                    <AmountField
                      id="cost"
                      label="Coûts directs par unité"
                      hint="Tout ce que vous dépensez à chaque fois que vous vendez une unité : matières, emballage, transport."
                      example="210"
                      unit="FCFA"
                      beat={BEAT.field1}
                      action={costHelp}
                      value={coutDirect.total}
                      onChange={actions.setCostTotal}
                    />
                  ) : (
                    <Expand className="grid gap-4">
                      <FieldHeader title="Coûts directs par unité" help={costHelp} />
                      <CostLines
                        lines={coutDirect.lignes}
                        suggestions={activity.costSuggestions}
                        total={cost}
                        focusId={focusId}
                        onAdd={addCostLine}
                        onUpdate={actions.updateCostLine}
                        onRemove={actions.removeCostLine}
                      />
                    </Expand>
                  )}
                  <DisclosureToggle
                    expanded={coutDirect.mode === "detail"}
                    collapsedLabel="Détailler mes coûts"
                    expandedLabel="Revenir au total des coûts"
                    onToggle={() => actions.setCostMode(coutDirect.mode === "total" ? "detail" : "total")}
                  />
                  {calcul.type === "making" && (
                    <RawMaterials
                      materials={calcul.matieres}
                      perUnit={materialsTotalOf(calcul)}
                      focusId={focusId}
                      onAdd={() => setFocusId(actions.addMaterial())}
                      onUpdate={actions.updateMaterial}
                      onRemove={actions.removeMaterial}
                    />
                  )}
                  <VariableFees
                    fees={calcul.fraisVariables}
                    perSale={feesPerSaleOf(calcul)}
                    focusId={focusId}
                    onAdd={() => setFocusId(actions.addVariableFee())}
                    onUpdate={actions.updateVariableFee}
                    onRemove={actions.removeVariableFee}
                  />
                </div>

                {sharedMode ? (
                  sharedBlock
                ) : (
                  <div className="grid gap-4">
                    {chargesFixes.mode === "total" ? (
                      <AmountField
                        id="fixed"
                        label="Charges fixes du mois"
                        hint="Loyer, électricité, transport… et votre salaire."
                        example="220 000"
                        unit="FCFA"
                        beat={BEAT.field2}
                        action={chargesHelp}
                        value={chargesFixes.total}
                        onChange={actions.setChargesTotal}
                      />
                    ) : (
                      <Expand className="grid gap-4">
                        <FieldHeader title="Charges fixes du mois" help={chargesHelp} />
                        <ChargeLines
                          lines={chargesFixes.lignes}
                          presets={chargePresetsFor(calcul.type)}
                          total={fixed}
                          focusId={focusId}
                          onTogglePreset={togglePreset}
                          onAddCustom={() => setFocusId(actions.addChargeLine({ label: "" }))}
                          onUpdate={actions.updateChargeLine}
                          onRemove={actions.removeChargeLine}
                        />
                      </Expand>
                    )}
                    <DisclosureToggle
                      expanded={chargesFixes.mode === "detail"}
                      collapsedLabel="Détailler mes charges"
                      expandedLabel="Revenir au total des charges"
                      onToggle={() => actions.setChargesMode(chargesFixes.mode === "total" ? "detail" : "total")}
                    />
                    {sharedLink}
                  </div>
                )}

                {showReminder && (
                  <RemunerationReminder onAdd={addRemuneration} onDismiss={actions.dismissRemunerationReminder} />
                )}

                <div className="grid gap-4">
                  <AmountField
                    id="volume"
                    label="Ventes par mois"
                    hint="Combien de ventes faites-vous en un mois ? Soyez réaliste."
                    example="2 000"
                    beat={BEAT.field3}
                    action={<HelpButton term="volume" />}
                    value={calcul.volume}
                    onChange={actions.setVolume}
                  />
                  {fixedPerUnit !== null && (
                    <p className="flex justify-between gap-4 text-muted-foreground">
                      <span>Part de charges par vente</span>
                      <span data-testid="fixed-per-unit" className="font-semibold text-foreground tabular-nums">
                        {formatMoney(fixedPerUnit)} F
                      </span>
                    </p>
                  )}
                </div>
              </form>
            </Card>
          </Step>

          <Step
            stepKey="result"
            title={STEP_TITLES.result}
            status={statuses.result}
            beat={BEAT.footer}
            className="lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:row-span-3 lg:self-start"
          >
            {unlocked ? (
              <>
                <Segmented
                  label="Prix à afficher"
                  value={calcul.modeResultat}
                  options={RESULT_MODES}
                  onChange={(mode: ResultMode) => actions.setModeResultat(mode)}
                />
                {calcul.modeResultat === "monPrix" && (
                  <AmountField
                    id="own-price"
                    label="Votre prix actuel"
                    hint="Le prix auquel vous vendez aujourd'hui."
                    example="400"
                    unit="FCFA"
                    value={calcul.prixActuel}
                    onChange={actions.setPrixActuel}
                  />
                )}
                {result !== null ? (
                  <>
                    <Tip tipKey="result">
                      Essayez une autre marge : changez-la dans « Votre marge et le marché » et regardez le prix
                      bouger.
                    </Tip>
                    <ResultCard result={result} calcul={effective} />
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        onClick={() => setSaveOpen(true)}
                        data-tour="save"
                        className="h-12 rounded-full px-6 text-base"
                      >
                        Enregistrer
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShareOpen(true)}
                        className="h-12 rounded-full px-6 text-base"
                      >
                        Partager
                      </Button>
                    </div>
                    {niveau >= 2 ? (
                      <>
                        <ManagementPanel calcul={effective} data={result.data} />
                        <ProjectionPanel calcul={effective} price={result.data.customerPrice} />
                      </>
                    ) : (
                      <TextAction onClick={() => stores.settings.getState().setNiveau(2)}>
                        Plus d'outils : marges, remise, seuil…
                      </TextAction>
                    )}
                  </>
                ) : (
                  <LockedHint>{message}</LockedHint>
                )}
              </>
            ) : (
              <LockedHint>{message}</LockedHint>
            )}
          </Step>

          <Step
            stepKey="adjust"
            title={STEP_TITLES.adjust}
            status={statuses.adjust}
            beat={BEAT.footer}
            className="lg:col-start-1 lg:row-start-3"
          >
            {unlocked ? (
              <AdjustPanel />
            ) : (
              <LockedHint announce={false}>Marge et frais de paiement : disponibles avec votre prix.</LockedHint>
            )}
          </Step>
        </div>
      </div>

      <ChangeActivityDialog pending={pending} onConfirm={confirmChange} onCancel={cancelChange} />
      <SaveSheet
        open={saveOpen}
        onOpenChange={setSaveOpen}
        defaultName={defaultPriceName(calcul, activity.label)}
        canUpdate={canUpdate}
        onSave={savePrice}
        onUpdate={updatePrice}
      />
      {result !== null && (
        <ShareSheet
          open={shareOpen}
          onOpenChange={setShareOpen}
          summary={buildSummary(effective, result)}
          title={calcul.nom.trim() === "" ? "Mon prix" : calcul.nom.trim()}
        />
      )}
    </>
  );
}
