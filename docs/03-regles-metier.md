# 03 — Règles métier

Cette page est la **spécification du moteur de calcul**. Elle est issue du prototype existant (`docs/Prix Malin.html`, fonction `compute`), clarifiée et corrigée là où le prototype est défaillant (voir [05](05-audit-existant.md)). Le moteur sera une bibliothèque pure testée avec les vecteurs ci-dessous.

## 1. Définitions

| Symbole | Nom | Définition |
|---|---|---|
| D | Coût direct unitaire | Σ (quantité × prix unitaire) des lignes de coûts directs |
| Fx | Charges fixes mensuelles | Σ des montants mensuels |
| V | Volume mensuel | Unités vendues par mois (entier ≥ 1) |
| FU | Part de charges fixes | Fx ÷ V |
| CR | **Coût de revient** | D + FU |
| m | Marge souhaitée | Part **du prix de vente** que l'on garde (0 ≤ m ≤ 0,70) |
| f | Frais de paiement | Part du prix prélevée par le canal de paiement (0 ≤ f ≤ 0,20) |
| a | Arrondi | Pas d'arrondi en F (0 = au franc) |
| P | Prix de vente HT | Voir RG-03 |
| t | Taux de TVA | 18 % si activée, sinon 0 |

## 2. Règles

**RG-01 — Coût de revient.** `CR = D + Fx ÷ V`.

**RG-02 — Dénominateur.** `den = 1 − m − f`. Le calcul est valide si `den > 0,05` et `CR > 0`. Sinon : pas de prix, message explicite (EXG-27).

**RG-03 — Prix.** `P_brut = CR ÷ den`.
- **Arrondi désactivé** (interrupteur ; il est **activé par défaut**, pas par défaut selon l'activité : revente 500, fabrication 25, prestation 500) : `P = ⌈P_brut⌉` (franc **supérieur**, jamais en dessous du prix brut : garantit que la marge visée est tenue ; le prototype arrondissait au plus proche, ce qui pouvait rogner la marge de moins d'un franc).
- **Arrondi activé** avec un pas `a` > 0 : `P = ⌈P_brut ÷ a⌉ × a` (toujours **au-dessus**, jamais sous le prix brut).
- L'arrondi s'applique au **prix de référence** choisi par le commutateur HT/TTC (RG-06).

**RG-04 — Marge sur prix de vente, pas sur coût.** La marge est un pourcentage du **prix**. Ajouter 25 % au coût donne 20 % du prix. Les deux taux sont affichés et nommés distinctement :
- *taux de marque* = marge ÷ P ;
- *taux de marge* = marge ÷ CR.

**RG-05 — Décomposition du prix HT.** Les frais de paiement sont calculés sur le **prix HT** (décision Q-07, TVA exclue de l'assiette). Dans le mode TTC de RG-06, `P` désigne le HT déduit. `frais = P × f` ; `marge = P − frais − CR` ; `P = D + FU + frais + marge`. L'arrondi se retrouve dans la marge, qui est donc **≥ à la marge visée**.

**RG-06 — TVA et commutateur HT/TTC.** La TVA est **optionnelle** (désactivée par défaut). Quand elle est activée, un **commutateur HT / TTC** désigne le **prix de référence** :
- **Mode HT** : `P_HT` est calculé (RG-03), arrondi si l'arrondi est activé ; `TVA = P_HT × t`, `TTC = P_HT + TVA` (peut être « non rond »).
- **Mode TTC** : on calcule `P_TTC = P_HT_brut × (1 + t)`, on l'arrondit si activé, puis `P_HT = P_TTC ÷ (1 + t)`. La marge se recalcule sur ce `P_HT` : elle reste **≥ à la marge visée**.
- Dans les deux cas, la TVA n'entre ni dans le coût, ni dans la marge ; elle est reversée à l'État.
- Une seule règle fiscale gérée : **un taux de TVA par prix**, 18 % par défaut, modifiable de 0 à 30 % (lot A1, Q-34). Un taux unique par calcul, pas de TVA multi-taux. Les régimes particuliers (simplifié, TSE…) ne sont pas gérés : optionnel, hors MVP.
- Le commutateur détermine aussi la base du **prix concurrent** (RG-10) et l'affichage du résumé partagé.

**RG-07 — Seuil de rentabilité.** `contribution = P × (1 − f) − D`. Si `contribution ≤ 0` : seuil impossible. Sinon `seuil = ⌈Fx ÷ contribution⌉`. `bénéfice_mensuel = V × contribution − Fx`.

**RG-08 — Volume invalide.** Si `V < 1` : aucun prix conseillé. *(Le prototype calcule alors un prix sans charges fixes, c'est un défaut : voir [05](05-audit-existant.md).)*

**RG-09 — Seuils de verdict.** Avec `plancher = D ÷ (1 − f)` (prix minimal pour ne pas perdre sur l'unité) et `équilibre = CR ÷ (1 − f)` (prix minimal pour couvrir tout) :
- `P < plancher` → perte à chaque vente ;
- `plancher ≤ P < équilibre` → charges non couvertes ;
- sinon bénéfice.
Ces règles servent surtout au **mode inverse** (EXG-26), où l'utilisateur impose son prix. En mode conseil, `P ≥ équilibre` est garanti par construction.

**RG-10 — Comparaison concurrent.** Soit `C` le prix du concurrent, exprimé **dans la même base que le commutateur HT/TTC** (libellé explicite dans l'interface : « prix affiché au client en TTC » ou « HT »). Sans TVA, base unique. `d = (client − C) ÷ C` où `client` = prix payé par le client.
- `C_HT < équilibre` → « le concurrent vend sous votre coût de revient », ne pas s'aligner ;
- `d > +15 %` → plus cher, afficher la marge au prix du concurrent ;
- `d < −15 %` → moins cher, suggérer une hausse testée ;
- sinon « bien placé ».

**RG-11 — Monnaie.** Montants stockés et calculés en **entiers de F CFA**. Les divisions produisent des valeurs exactes (fractions ou milli-francs) arrondies seulement à l'affichage et à l'étape d'arrondi du prix. Affichage : séparateur de milliers espace insécable, « F » ou « F CFA ».

**RG-12 — Plage de saisie.** Quantités ≥ 0 (décimales admises : 0,5 kg). Prix et montants ≥ 0. Marge 0–70 %. Frais 0–20 %. Valeurs non numériques traitées comme 0 avec signalement visuel.

**RG-25 — Marge en montant fixe** *(lot A2, Q-30, à valider par la comptable)*. L'utilisateur peut exprimer sa marge en **F par unité** au lieu d'un pourcentage : `P_brut = (CR + montant) ÷ (1 − f)`. Les frais restent calculés sur le prix HT (Q-07), l'arrondi s'applique comme en RG-03 / RG-06, et la marge réelle après arrondi est `≥ montant`. Un montant de 0 F donne le prix d'équilibre. Pas de plafond de 70 % dans ce mode (le montant est une décision explicite). Pourcentage et montant s'excluent : fournir les deux est une entrée invalide. *Vecteur : bissap, montant 150 F, frais 1 %, arrondi 25 → brut 474,75 → **475 F**, frais 4,75, marge 150,25.*

**RG-13 — Pertes (freinte)** *(lot G1, à valider par la comptable)*. Une perte `p` (0 à 50 %) sur le coût direct le majore : coût réel `= coût ÷ (1 − p)`. Appliquée à chaque ligne de coût. *Vecteur : 1 000 F d'achat, 10 % de perte → 1 111,11 F ; bissap (210 F) à 10 % → 233,33 F.*

**RG-16 — Effet d'une remise** *(lot G1)*. Contribution `c = P × (1 − f) − D` ; avec une remise `r` % : `c' = P × (1 − r) × (1 − f) − D`. Si `c' > 0`, volume nécessaire pour gagner autant : `V × c ÷ c'` (arrondi au-dessus) ; hausse `= c ÷ c' − 1`. Si `c' ≤ 0` : perte à chaque vente. Si `c ≤ 0` au départ : rien à comparer. *Vecteur : P 1 000, D 700, f 0, V 100, remise 10 % → c = 300, c' = 200, ×1,5 : 150 ventes, +50 %.*

**RG-17 — Coût cible** *(lot G1)*. Pour un prix de marché `C` (converti en HT si la base est TTC) et une marge `m` : `D_max = C × (1 − m − f) − Fx ÷ V`. `D > D_max` : coût trop haut de `D − D_max` ; `D_max < 0` : prix de marché inatteignable. *Vecteur : C 1 500, m 25 %, f 1 %, charges 110 F/unité → D_max = 1 000 F.*

**RG-18 — « Et si ? »** *(lot G1)*. Au prix de vente affiché, le bénéfice du mois est recalculé avec des achats `±x %` (coût direct) et des ventes `±y %` (volume arrondi, ≥ 1). Aucune formule nouvelle : le moteur d'analyse d'un prix imposé est appelé deux fois. *Vecteur : bissap à 450 F, bénéfice 251 000 F ; achats +10 % → 209 000 F ; ventes −20 % → 156 800 F ; les deux → 123 200 F.*

**RG-19 — Seuil de rentabilité détaillé** *(lot G1)*. En plus de RG-07 : CA au seuil `= seuil × P_HT` ; jours `= ⌈seuil × 30 ÷ V⌉` ; marge de sécurité `= (V − seuil) ÷ V` (négative sous le seuil). *Vecteur : bissap → 935 ventes, 420 750 F, 15 jours, 53,25 %.*

**RG-26 — Frais variables par vente** *(lot B1, Q-31, à valider par la comptable)*. Des frais (transport, commission, gaz…) saisis **par vente** ou **par mois** s'ajoutent au **coût direct** : un frais mensuel vaut `montant ÷ volume` par vente (ignoré tant que le volume manque). Les **pertes (RG-13) ne s'appliquent pas** à ces frais. Aucune nouvelle formule du moteur : ce sont des lignes de coût direct. *Vecteur : bissap + 30 F par vente → coût direct 240 F → prix 475 F ; + 40 000 F par mois (÷ 2 000 = 20 F) → 50 F par vente en tout.*

**RG-27 — Charges suggérées** *(lot B2)*. Les pastilles de charges dépendent de l'activité : toutes proposent Internet, Publicité, Assurance, Frais bancaires, Patente et taxes ; « Je fabrique » ajoute « Usure du matériel » et « Énergie de production » ; « Prestation » ajoute « Usure du matériel ». « Usure du matériel » est une charge **qui ne sort pas en argent** ce mois-ci mais qu'il faut mettre de côté pour racheter (RG-14 simplifiée : saisie à la main, pas de calcul d'amortissement automatique).

**RG-28 — Matières premières** *(lot C, Q-35 : « Je fabrique » seulement, à valider par la comptable)*. Une matière est un achat (prix `a`, unité libre) qui permet de produire `r` unités vendables : coût par unité `= a ÷ r` ; tant que `r = 0`, la matière n'est pas comptée. Les matières **s'ajoutent** au coût direct saisi (total ou détail) et **subissent les pertes** (RG-13), contrairement aux frais variables (RG-26). Sans coût direct saisi, les matières suffisent à produire un prix. *Vecteur : sac de sucre 25 000 F pour 400 bouteilles → 62,5 F par bouteille ; bissap (210 F) + sucre → coût direct 272,5 F → prix 525 F ; sans coût saisi et sans autre charge que 220 000 F pour 2 000 ventes → 250 F.*

**RG-20 — Qui paie mes charges ?** *(lot G3, à valider par la comptable)*. Pour chaque prix enregistré avec des ventes : contribution mensuelle `= (P_HT − frais − D) × V` ; part `= contribution ÷ somme des contributions` ; marge moyenne avant charges fixes `= Σ contributions ÷ Σ (P_HT × V)`. Classé du plus contributeur au moins. *Vecteur : bissap seul → 471 000 F, 100 %, 52,3 F de marge moyenne pour 100 F de ventes.*

**RG-21 — Projection sur 12 mois** *(lot G3, Q-32)*. Chaque mois est saisi à la main, en **ventes** ou en **% des ventes par mois** (100 % = le volume saisi, pas de croissance composée). Pour un mois de `v` ventes au prix donné : résultat `= v × contribution − charges fixes` (sans vente : `−charges fixes`) ; CA `= v × P_HT` ; coûts `= CA − résultat`. Totaux sur 12 mois et premier mois bénéficiaire. Changer de mode convertit les valeurs (100 % de 2 000 ↔ 2 000 ventes). *Vecteur : bissap à 450 F, 2 000 ventes ×12 → 251 000 F par mois, 3 012 000 F sur l'année ; un mois à 0 vente → −220 000 F.*

**Niveaux de lecture** *(lot G2, Q-38)*. Réglage `niveau` : 1 « Mon prix » (écran de base), 2 « Mes marges » (pilotage, projection, « Qui paie mes charges ? »), 3 « Mon pilotage » (suivi du réel, lot G4). Choix explicite dans Réglages ; au niveau 1, un lien « Plus d'outils » passe au niveau 2. **TVA par défaut** (Q-34) : taux proposé à l'activation de la TVA sur un prix, réglable dans Réglages (0 à 30 %).

### RG-22 — Écart entre prévu et réel d'un mois

Résultat du mois = ventes × (prix HT × (1 − frais) − coût direct) − charges fixes. L'écart (réel − prévu) se range en quatre causes qui s'additionnent exactement :

- ventes : (ventes réelles − prévues) × contribution prévue par vente ;
- prix : ventes réelles × (prix réel − prévu) × (1 − frais) ;
- coût : ventes réelles × (coût prévu − coût réel) ;
- charges : charges prévues − charges réelles.

Vecteur V-22 : prévu 100 ventes, 500 F, coût 300 F, charges 10 000 F, frais 0 → +10 000 F. Réel 70 ventes, 450 F, coût 330 F, charges 11 000 F → −2 600 F. Écart −12 600 = −6 000 − 3 500 − 2 100 − 1 000. Valeurs hors bornes (négatives, frais > 20 %) : `INVALID_INPUT`.

### RG-23 — Bilan rattaché à un prix

Un bilan = un prix enregistré + un mois (`AAAA-MM`) + le réel saisi. Le prévu est figé à la saisie (ADR-0016). Un prix sans ventes prévues ne peut pas avoir de bilan. Un seul bilan par prix et par mois (le nouveau remplace l'ancien). Visible au niveau 3.

**RG-24 — Argent en caisse** *(à valider par la comptable ⚖)*. Variation de caisse du mois `≈ résultat − hausse des créances − hausse du stock + amortissement`, arrondie au franc. Les hausses se calculent `fin − début` (négatives si elles baissent) ; un couple incomplet compte pour zéro. C'est une estimation, présentée comme telle. *Vecteur : résultat 200 000 F, créances 0 → 150 000, stock 40 000 → 30 000, amortissement 5 000 → 65 000 F.*

**RG-29 — Analyse d'une feuille** *(ADR-0019)*. Pour les produits de la feuille qui ont un résultat et des ventes : chiffre d'affaires `= Σ prix HT × ventes` ; apport `= Σ (prix HT − frais de paiement − coût direct) × ventes` (RG-20) ; résultat du mois `= apport − charges de la feuille`. Les produits incomplets sont comptés à part, jamais devinés. Seuil de la feuille `= ⌈charges × chiffre d'affaires ÷ apport⌉` (au même mélange de produits) ; sans charges ou si l'apport est nul ou négatif, pas de seuil. Marge nette `= résultat ÷ chiffre d'affaires`. *Vecteur : le bissap seul (450 F, 2 000 ventes, charges 220 000 F) → chiffre d'affaires 900 000 F, apport 471 000 F, résultat 251 000 F, seuil 420 383 F.*

## 3. Vecteurs de test (référence TDD)

Calculés avec l'algorithme du prototype, sur les trois exemples préremplis. Tout moteur doit retrouver exactement ces valeurs.

| Cas | D | Fx | V | CR | m | f | a | P_brut | **P** | Frais/u | Marge/u | Taux de marque | Seuil | Bénéfice/mois |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Revente — pagne wax | 9 600 | 189 000 | 120 | 11 175 | 20 % | 1 % | 500 | 14 145,57 | **14 500** | 145 | 3 180 | 21,93 % | 40 | 381 600 |
| Fabrication — bissap | 210 | 220 000 | 2 000 | 320 | 25 % | 1 % | 25 | 432,43 | **450** | 4,5 | 125,5 | 27,89 % | 935 | 251 000 |
| Prestation — tresses | 6 300 | 122 000 | 80 | 7 825 | 30 % | 0 % | 500 | 11 178,57 | **11 500** | 0 | 3 675 | 31,96 % | 24 | 294 000 |

Coefficient (P ÷ D) : 1,51 · 2,14 · 1,83.

### Cas limites à couvrir

| Cas | Entrée | Résultat attendu |
|---|---|---|
| Volume nul | bissap avec V = 0 | **pas de prix** (le prototype affiche 300 F pour un coût de revient de 320 F : défaut) |
| Marge + frais trop hauts | m = 70 %, f = 30 % | `den ≤ 0,05` → pas de prix |
| Coût nul | aucune ligne | pas de prix |
| Arrondi désactivé | switch off | franc supérieur de P_brut (432,43 → **433**) |
| Mode TTC | P_HT_brut = 432,43 ; t = 18 % ; a = 25 | TTC brut 510,27 → **TTC 525** ; HT = 444,92 ; marge ≥ visée |
| Arrondi supérieur | P_brut = 432,43 ; a = 25 | 450 |
| P_brut déjà rond | P_brut = 450 ; a = 25 | 450 (pas 475) |
| TVA | P = 450, t = 18 % | TVA 81, TTC 531 |
| Contribution ≤ 0 | f = 20 %, D > P×0,8 | seuil « impossible » |
| Concurrent sous le coût | C = 250, bissap | message « ne vous alignez pas » |
| Quantité décimale | 0,5 × 1 200 | ligne = 600 |

### Propriétés (tests de propriété)

Pour tout jeu d'entrées valide :
1. `P ≥ P_brut` et `P − P_brut < a` (si `a > 0`).
2. `D + FU + frais + marge = P` exactement.
3. `marge ≥ m × P` : le taux de marque obtenu n'est jamais inférieur au taux visé (conséquence de `P ≥ P_brut`).
4. `P` est croissant en `m`, en `f`, en `D`, en `Fx`, et décroissant en `V`.
5. Le calcul est **identique** sur web, Android et iOS.
