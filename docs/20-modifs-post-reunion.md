# 20 — Modifications et intégrations après la dernière rencontre

> Statut : **brouillon à valider** (2026-12-07). Sources : `docs/tmp.txt` (notes de réunion) et `docs/legacy/` (maquettes reçues). Rien n'est codé. Les règles du moteur ne changent qu'après validation, en mettant à jour `docs/03-regles-metier.md` et les tests dans la même modification (SDD + TDD).

## 1. Sources analysées

| Fichier | Nature | Contenu utile |
|---|---|---|
| `docs/tmp.txt` | Notes brutes de réunion | 8 demandes (section 2) |
| `docs/legacy/index.html` (= `index (1).html`, identiques) | Maquette « **Simulprix** », 1 fichier, 200 Ko, JS complet | Calcul multi-produits : matières, emballages, main-d'œuvre, charges directes/indirectes, seuil de rentabilité, projection 12 mois, scénarios A/B, historique, positionnement par commune, export PDF/CSV |
| `docs/legacy/Prix Malin.html` | Prototype initial du projet | Déjà intégré au lot 1 (presets, ticket de caisse, verdict, échelle de prix). Aucune action. |

**Point de vigilance (Q-21)** : l'origine de « Simulprix » est à confirmer. Le projet interdit de reprendre du code des projets de l'employeur. **On s'en sert comme spécification fonctionnelle (quoi calculer, quels écrans), jamais en copiant son code ni ses textes.** Tout est réécrit dans l'architecture du projet (moteur pur, zod, shadcn, GSAP).

## 2. Demandes de `tmp.txt`, interprétation et décision à prendre

Les notes sont courtes ; chaque ligne est interprétée ci-dessous. Les interprétations marquées **(?)** sont à confirmer avec l'équipe avant de coder.

| # | Note | Interprétation | État actuel | Impact |
|---|---|---|---|---|
| N1 | « montant fixe » | **(?)** Marge exprimée en **montant fixe par unité** (ex. +500 F) au lieu d'un pourcentage. Présente dans Simulprix (`methode: 'fixe'`, `margeFixe`). | Marge en % du prix de vente seulement (RG-04). | Moteur + app |
| N2 | « pouvoir modifier le taux de la TVA » | Taux de TVA réglable (défaut 18 %). | Le moteur accepte déjà `vat.ratePct`, mais le modèle de l'app (`tva: { actif, base }`) et l'écran ne l'exposent pas ; `CLAUDE.md` dit « single rate (18 %) ». | App surtout, doc et test moteur |
| N3 | « ajouter les fix indirects (variable) » | **(?)** Ajouter des **charges indirectes variables** : proportionnelles aux ventes mais non rattachées à un produit (ex. transport, commissions, énergie), à distinguer des charges fixes mensuelles. Dans Simulprix : « charges directes annexes » (`acd`) divisées par la quantité. | Seulement coût direct (par unité) et charges fixes (par mois). | Moteur + app + règles métier |
| N4 | « proposition de charges détaillé » | Liste de charges **suggérées** à cocher/pré-remplir dans le détail des charges. Simulprix a 8 postes types (`CI_ITEMS`) et 4 charges directes annexes (`ACD_ITEMS`). | Détail des charges en lignes libres, avec suggestions limitées. | App + contenu |
| N5 | « calcul de rentabilité » | Nouvel écran/section de **rentabilité** : seuil de rentabilité (unités, CA, jours), marge de sécurité, résultat mensuel/annuel. | Le moteur calcule déjà `breakEvenUnits` et `monthlyProfit`, mais seul un résumé apparaît dans le résultat. | Surtout app |
| N6 | « dans la projection pouvoir saisir à la main ou avec des pourcentages » | Projection des ventes/résultat sur 12 mois où l'on saisit **chaque mois en unités** ou **en % de variation** (croissance, saisonnalité). Simulprix projette 12 mois identiques, sans saisie. | Aucune projection. | Moteur (fonction pure) + app |
| N7 | « je fabrique => matières premières : désignation, prix, unité » | Pour le type **Je fabrique**, détailler les **matières premières** : désignation, prix d'achat, unité d'achat (sac, kg, litre…), plus la quantité par unité produite. | Lignes « libellé, quantité, prix unitaire » sans unité d'achat ni rendement. | Modèle + app + moteur éventuel |
| N8 | (séparateurs) | Trois blocs : charges / rentabilité / fabrication. | — | Sert de plan de lots |

## 3. Ce que Simulprix apporte (logique à reprendre, par thème)

| Thème | Logique dans la maquette | Équivalent dans Prix Malin | Écart à traiter |
|---|---|---|---|
| Matières premières | Prix du lot ÷ rendement : `coût unitaire = prix ÷ nb d'unités produites par lot` (`m.prix / m.prod`) | Ligne `quantité × prix unitaire` | **Rendement par lot** à ajouter (N7) |
| Emballages | Même mécanique que les matières | Fondus dans le coût direct | Option : catégorie « emballage » en détail |
| Main-d'œuvre | Salaire ÷ **capacité** du poste (unités/mois), sinon ÷ volume | « Ma rémunération » en charge fixe | Option : main-d'œuvre **variable** par unité (lié à N3) |
| Charges directes annexes | Montant mensuel ÷ volume (transport, énergie, sous-traitance) | Absent | N3 |
| Charges indirectes | 8 postes mensuels ÷ volume | Charges fixes | Suggestions détaillées (N4) |
| Prix | `HT = coût de revient × (1 + taux)` : **majoration sur le coût (markup)** ou marge fixe | `HT = coût ÷ (1 − marge − frais)` : **marge sur le prix** (RG-04) | **Divergence de méthode** : voir risque R1 |
| TVA | `TTC = HT × (1 + tva)`, taux modifiable | 18 % optionnelle | N2 |
| Diagnostic | 5 niveaux selon la marge (<10, 10-20, 20-35, 35-60, ≥60 %) | Verdict par couverture des coûts et position vs concurrent | Option : jauge de marge (pédagogique) |
| Seuil de rentabilité | `ceil(charges ÷ (prix − coût variable))`, CA seuil, jours, marge de sécurité | `breakEvenUnits` (moteur) | Afficher plus (N5) |
| Résultat | CA − coûts variables − charges, par mois et par an | `monthlyProfit` | Annuel et projection (N5, N6) |
| Prix du marché | Écart en % + conseil | Concurrent + verdict (déjà plus complet) | Rien |
| Vue globale | Tableau consolidé multi-produits (CA et résultat annuels, total) | « Mon activité » (charges partagées) | **Récapitulatif multi-produits** (nouveau, voir §4 lot C) |
| Scénarios A/B | Comparer deux marges sur un produit | « Ajuster » + dupliquer un prix | Comparateur optionnel |
| Historique et positionnement | Enregistrer par commune, médiane des prix « retenus » du même produit/commune | « Mes prix » (local, sans commune) | **Hors lot 1** : suppose des données partagées (serveur, V2). À versionner dans la roadmap, pas à coder maintenant. |
| Export | PDF (impression) et CSV | Partage texte | Export CSV/PDF possible, voir lot E |

## 3 bis. Rapprochement note par note avec le legacy (vérifié dans le code de `legacy/index.html`)

Légende : **Existe** = fonctionne dans la maquette · **Partiel** = présent mais incomplet ou défaillant · **Absent**.

| Note | Dans Simulprix | Où (lignes de `legacy/index.html`) | Constat | À faire dans Prix Malin |
|---|---|---|---|---|
| N1 · montant fixe | **Partiel, défaillant** : onglet « Montant fixe (FCFA) », prix = coût de revient + montant | UI 795-798 ; `setMethode` 1465 ; `computeProduit` 1534 | **Bug** : le champ `marge-fixe-v` n'appelle que `calcul()`, et ni `calcul()` ni aucune autre fonction ne copie sa valeur dans `p.margeFixe` (seules lectures : 1304, 1534, 1751, 1876). Le mode montant fixe donne donc toujours `coût + 0`. Inutilisable comme référence de code ; la règle (HT = coût + montant) reste valable. | Lot A2. Le montant est ajouté **avant** frais : `HT = (coût de revient + montant) ÷ (1 − frais)`. Test du moteur d'abord. |
| N2 · taux de TVA | **Partiel** : 3 pastilles figées « 18 % CI », « 0 % exonéré », « 10 % réduit » ; pas de saisie libre | UI 803-806 ; `setTva` 1480 ; `computeProduit` `pvTTC = pvHT × (1 + tva)` | Le taux est modifiable parmi 3 valeurs, par produit. Le « 10 % réduit » est une valeur de la maquette, **à vérifier** (le taux ivoirien en vigueur est à confirmer avec la comptable avant de le proposer). | Lot A1 : pastilles 18 / 0 + champ libre (0-30). Taux **par prix**, défaut dans Réglages (Q-34). |
| N3 · fix indirects (variable) | **Partiel** : « D · Autres charges directes » = 4 postes mensuels (transport/livraison, énergie de production, sous-traitance, autre) **÷ volume** ; les charges indirectes E sont toutes fixes | `ACD_ITEMS` 1100 ; UI 721-725 ; `computeProduit` bloc D (1523-1525) | La maquette traite ces frais comme un **montant mensuel réparti sur le volume**, donc proportionnel au volume mais saisi au mois. Pas de vraie ligne « variable par vente ». Pas de catégorie « indirect variable » séparée. | Lot B1 : saisir par vente **ou** par mois (converti ÷ volume), intégré au coût direct. Q-31 reste ouverte. |
| N4 · charges détaillées proposées | **Existe** : 8 postes types + 4 charges annexes, pré-affichés, montants à 0 | `CI_ITEMS` 1101-1102 (loyer/amortissement, salaires encadrement et admin, électricité/eau, internet/téléphone, marketing, frais bancaires, assurances, autres) ; `ACD_ITEMS` 1100 | Liste statique, toujours tous affichés, aucun choix par type d'activité (restauration ≠ service). | Lot B2 : proposer selon le type (`resale/making/service`), cases à cocher, contenu dans `content/`. Garder les rubriques, **réécrire les libellés**. |
| N5 · calcul de rentabilité | **Existe** (page « Simulation CA ») : seuil en unités / CA / jours, marge de sécurité en unités et %, alerte 3 états, résultat mensuel et annuel, CA HT/TTC | `computeProduit` 1538-1556 ; `calcul()` bloc « Break-even » ; UI `p-simul` 899-994 | Formules : `mcv = pvHT − coût direct` ; `beQte = ceil(charges ÷ mcv)` ; `beCA = beQte × pvHT` ; `beJ = ceil(beQte ÷ qty × 30)` ; `beMS = qty − beQte`. **Écart** : la maquette ignore les frais de paiement (pas de `frais`) et le résultat annuel = mensuel × 12. Le moteur Prix Malin les gère déjà (`breakEvenUnits`, `monthlyProfit`, contribution nette de frais). | Lot D1 : afficher ces indicateurs depuis le moteur. Ajouter dans le moteur : seuil en CA, en jours, marge de sécurité (nouvelles `RG-xx`). Alerte « ne couvre même pas le coût variable » = déjà `LOSS_PER_SALE`. |
| N6 · projection à la main ou en % | **Partiel** : 12 mois **identiques** (même quantité chaque mois), lecture seule | `calcul()` bloc « 12 mois » ; UI 983-1000 (tableau Mois / Quantité / CA HT / CA TTC / Charges / Résultat + total) | Seul le **gabarit** du tableau est réutilisable (colonnes, totaux). Aucune saisie manuelle, aucun %. Les noms de mois existent (`MOIS_FR` 1103). | Lot D2 : à concevoir (voir Q-32). Fonction pure `projectYear` dans le moteur. |
| N7 · je fabrique → matières premières (désignation, prix, unité) | **Existe, plus riche que la note** : tableau « Désignation · Prix du lot · Qté achetée · Unité · Unités produites par lot · Coût/unité » | UI 653-672 ; `newProduit` 1117-1129 (`mat`) ; `renderMatTable` 1161 | Formule : `coût/unité = prix du lot ÷ unités produites par lot`. **Bug** : la colonne « Qté achetée » (`qte`) est saisie mais **jamais utilisée** dans le calcul (`m.prix / m.prod` seulement). Même structure pour emballages (1180). Unité = texte libre (sac, boîte), sans effet sur le calcul. | Lot C1 : reprendre le principe prix du lot ÷ rendement ; **supprimer** la colonne inutile ou lui donner un sens (ex. : coût de la quantité réellement utilisée). Unité d'achat en liste (Q-35). |

### Fonctionnalités du legacy sans note correspondante (à décider)

| Fonctionnalité | Constat | Proposition |
|---|---|---|
| Main-d'œuvre directe (bloc C) : coût mensuel du poste ÷ capacité de production (ou ÷ volume si vide) | Existe (1198-1213, 1519-1521) ; cohérent et utile pour « Je fabrique » | Lot C3, optionnel |
| Emballage et consommables (bloc B) | Existe, même mécanique que les matières | Catégorie du détail, lot C3 |
| Types d'activité : produit, commerce, service, **restauration** | 4 types dans la maquette ; Prix Malin en a 3 | Q-36 : ajouter « restauration » ou la ranger dans « Je fabrique » ? |
| Jauge de diagnostic de marge (5 niveaux, seuils 10/20/35/60 %) | Existe ; bornes **sur le taux de marge sur prix**, donc compatibles avec RG-04 | Optionnel, côté pédagogie |
| Pastilles de marge par métier (5 % gros, 15 % épicerie, 30 % standard, 50 % service, 100 % premium) | **Piège** : ce sont des **taux de majoration** (jusqu'à 200 %). 100 % de majoration = 50 % de marge sur prix, hors de la limite 0-70 du moteur. | Ne pas reprendre tels quels (R1) |
| Commune avec liste de 24 communes et datalist | Sert uniquement au positionnement | Hors lot 1 |
| Quantité par curseur 1-10 000 | Déjà couvert par volume | Rien |
| Sauvegarde/chargement (`saveData`, `loadData`), « réinitialiser » | Existe | Déjà en Réglages (export/import JSON) |

## 4. Plan d'intégration proposé

### État d'avancement (2026-12-07)

Les lots ont été regroupés selon [docs/22](22-workflow-integration.md) (A → G1 → B → C → G2 → G3 → G4). Recette : [docs/23](23-recette.md).

| Lot | Contenu | État |
|---|---|---|
| A | TVA à taux modifiable, marge en montant | Livré, à tester |
| G1 | Pertes, seuil détaillé, remise, coût cible, « et si » | Livré, à tester |
| B | Frais variables, charges suggérées | Livré, à tester |
| C | Matières premières et unités | Livré, à tester |
| G2 | Niveaux de lecture, TVA par défaut | Livré, à tester |
| G3 | Projection 12 mois, qui paie mes charges | Livré, à tester |
| G4 | Bilan du mois et écarts (RG-22, RG-23) | Livré, à tester |
| — | Trésorerie (RG-24), rappel mensuel, corrections issues de la recette | Reporté |

Ordre par dépendance. Chaque lot : règle `RG-xx` écrite d'abord, test rouge, code, mise à jour de `docs/15` (écrans) et `docs/17` (leçons).

### Lot A — Réglages de prix (rapide, faible risque)

- **A1 · Taux de TVA modifiable (N2)** : ajouter `tva.tauxPct` (0-30, défaut 18) dans `calculSchema`, transmettre `ratePct` au moteur (déjà prévu). Champ dans « Ajuster », visible quand la TVA est active. Migration de schéma : `SCHEMA_VERSION` passe à 2 avec valeur par défaut 18 à la lecture (ADR-0012). Mettre à jour `CLAUDE.md` (« single rate »).
- **A2 · Marge en montant fixe (N1)** : nouveau mode `marge.mode = "pourcent" | "montant"`. En montant, `HT = (coût de revient + montant) ÷ (1 − frais)` (les frais restent sur le prix HT, Q-07). Nouvelle règle `RG-xx` + vecteurs de test. Ajuster le verdict et l'indicateur « marge réelle sur le prix ».

### Lot B — Charges (N3, N4)

- **B1 · Charges indirectes variables (N3)** : nouvelle catégorie à côté des charges fixes. Deux options de modélisation à trancher (§5, Q-A) :
  1. un **pourcentage du prix** (commissions, frais) : déjà couvert par « frais de paiement » ; l'étendre en `autres frais variables %` ;
  2. un **montant par unité** non rattaché à un produit (transport, énergie) : à ajouter au coût direct dans le calcul.
  Recommandation : option 2 sous le nom « Frais variables par vente », intégrée au **coût direct** côté moteur (aucun nouveau concept de formule), avec une section distincte à l'écran pour que l'utilisateur comprenne la différence avec les charges fixes.
- **B2 · Charges suggérées en détail (N4)** : liste proposée (loyer, électricité/eau, internet/téléphone, publicité, frais bancaires, assurances, transport, énergie de production, sous-traitance…), à cocher ; contenu dans `content/` (schéma versionné, ADR-0005), pas dans les composants. Libellés réécrits, pas copiés de Simulprix.

### Lot C — Fabrication et matières premières (N7)

- **C1 · Matières premières** : pour `making`, ligne enrichie : désignation, prix d'achat, unité d'achat, **quantité obtenue par achat** (rendement). Coût unitaire = prix ÷ rendement. Aucune dépendance moteur : le calcul se fait dans `model.ts` (`directTotalOf`) puis le moteur reçoit `quantity × unitPrice` comme aujourd'hui.
- **C2 · Catalogue d'unités** (sac, kg, litre, pièce, boîte…) dans `content/`.
- **C3 (optionnel) · Emballage et main-d'œuvre par unité** comme catégories du détail (voir §3).
- À valider avec l'équipe : la liste d'unités, et si une **matière partagée entre produits** (ex. farine) doit exister dans « Mon activité » (`lib/shared.ts`) pour ne pas la ressaisir.

### Lot D — Rentabilité et projection (N5, N6)

- **D1 · Écran « Rentabilité »** (nouvelle étape ou section sous le résultat) : seuil en unités, en CA, en jours de vente, marge de sécurité, résultat mensuel et annuel, alerte (sous/sur le seuil). Calcul dans le moteur (`analysis.ts`), l'app ne fait que l'afficher.
- **D2 · Projection sur 12 mois (N6)** : fonction **pure** `projectYear(base, months)` dans le moteur, où chaque mois est saisi soit en **unités** soit en **% de variation** (par rapport au mois précédent ou au volume de base, à trancher, Q-B). Sortie : CA, coûts, résultat par mois, totaux, premier mois rentable. Stockage : tableau de 12 entrées dans le calcul (zod), tableau saisissable, courbe simple (barres, sans nouvelle bibliothèque si possible ; sinon recharts via shadcn chart, avec recommandation puis ADR, L-33).
- **D3 (optionnel) · Scénarios A/B** : comparer deux réglages d'un même prix côte à côte (idée de Simulprix), à décider.

### Lot E — Vue d'ensemble (optionnel, à valider)

- **E1 · Récapitulatif multi-produits** dans « Mon activité » : coût de revient, prix, résultat mensuel et annuel par produit, total. S'appuie sur les calculs enregistrés.
- **E2 · Export CSV/PDF** de la liste ou d'un prix (impression navigateur ; fichier local, aucun appel réseau, comme l'existant).

### Hors périmètre (à noter dans la roadmap)

- **Historique par commune et positionnement** (médiane des prix « retenus ») : dépend de données partagées entre utilisateurs → lot API/back-office et statistiques V2 (Q-20 sur la confidentialité). Ne pas le simuler en local : il n'aurait aucune valeur avec un seul utilisateur.

## 5. Décisions à prendre (ajouter dans `docs/08-questions-ouvertes.md`)

| ID proposé | Question | Recommandation |
|---|---|---|
| Q-30 | « Montant fixe » : marge en F par unité ? | Oui (mode montant, lot A2). |
| Q-31 | « Fix indirects (variable) » : montant par vente ou pourcentage du prix ? | Montant par vente, intégré au coût direct (B1). |
| Q-32 | Projection : le % se calcule-t-il sur le mois précédent (croissance composée) ou sur le volume de base ? | Sur le volume de base (plus lisible pour un commerçant) ; croissance composée en option. |
| Q-33 | Origine et droits de « Simulprix » (Q-21) : peut-on s'en inspirer fonctionnellement ? | À confirmer avant le lot B, C et D. |
| Q-34 | La TVA modifiable s'applique-t-elle à tous les prix, ou un taux par prix ? | Un taux par prix, défaut global dans Réglages. |
| Q-36 | Ajouter le type « restauration » (présent dans Simulprix) ? | À arbitrer ; sinon le ranger dans « Je fabrique ». |
| Q-35 | Rentabilité et projection : pour tous les types ou seulement « Je fabrique » ? | Tous les types ; matières premières seulement pour « Je fabrique ». |

## 6. Risques

| ID | Risque | Mesure |
|---|---|---|
| R1 | **Deux méthodes de marge incompatibles** : Simulprix majore le coût (30 % → prix = coût × 1,3, marge réelle 23 %), Prix Malin calcule la marge sur le prix (30 % → prix = coût ÷ 0,7). Un même « 30 % » donne deux prix. | Ne pas importer le markup. Garder RG-04. Afficher les deux indicateurs (déjà : « marge réelle sur le prix », coefficient). Expliquer dans « Comprendre » (article existant à compléter). |
| R2 | Le moteur **ne doit pas recevoir de dépendance** et doit rester à couverture 100 % (L-18). | Toute nouvelle fonction (marge fixe, projection, rentabilité) dans `domain` avec ses vecteurs de test. |
| R3 | **Changement de schéma** des calculs déjà enregistrés sur les appareils. | Migration v1 → v2 avec valeurs par défaut, test de relecture d'un v1 (ADR-0012). |
| R4 | **Surcharge de l'écran Calculer** (stepper à 4 étapes, mobile 360 px). | Les nouveautés vont dans « Ajuster », le détail des charges, ou une étape « Rentabilité » après le résultat ; tester à 360 px (L-40). |
| R5 | Texte et chiffres de la maquette copiés tels quels (droits, ton). | Réécrire en suivant `docs/07-brief-ux.md` ; valider le fond avec la comptable. |
| R6 | Données saisies des matières premières sensibles pour un artisan (recettes). | Rien ne quitte l'appareil ; rappeler que l'export JSON contient ces données. |

## 7. Documents à mettre à jour avec cette évolution

`docs/03-regles-metier.md` (RG marge fixe, frais variables, rentabilité, projection, TVA modifiable) · `docs/02-cahier-des-charges.md` (nouvelles `EXG-xx`) · `docs/15-ecrans.md` (Q2/Q3, Résultat, nouvel écran Rentabilité) · `docs/08-questions-ouvertes.md` (Q-30 à Q-35) · `docs/adr/` (ADR pour la migration de schéma v2 et pour une éventuelle bibliothèque de graphiques) · `docs/19-etat-lot-1.md` (devient lot 1.1) · `docs/ui-ux/DESIGN.md` avant tout changement visuel · `CLAUDE.md` (TVA à taux unique).

## 8. Résumé en une page

1. **Rapide** : TVA modifiable, marge en montant fixe (lot A).
2. **Charges** : frais variables par vente et charges suggérées (lot B).
3. **Fabrication** : matières premières avec unité et rendement (lot C).
4. **Rentabilité** : seuil, résultat annuel, projection 12 mois saisie à la main ou en % (lot D).
5. **À valider d'abord** : Q-30 à Q-35, surtout l'origine de Simulprix (Q-33) et le sens de « fix indirects (variable) » (Q-31).
6. **Ne pas faire** : copier le code de la maquette, importer sa méthode de marge, simuler le positionnement par commune sans serveur.
