# 21 — Contrôle de gestion pour tous : simuler et suivre

> Statut : **proposition à valider** (2026-12-07), suite à [docs/20](20-modifs-post-reunion.md). Rien n'est codé. Les règles `RG-13` et suivantes sont des **candidates** : elles n'entrent dans `docs/03` qu'après validation, avec leurs tests. Les points fiscaux et comptables sont **à valider avec la comptable** ; ils sont marqués ⚖.

## 1. Décisions prises

| Sujet | Décision | Conséquence |
|---|---|---|
| Simuler ou suivre le réel | **Les deux, combinés** : on simule (le prévu), puis on peut saisir le réel du mois et comparer. | Nouveau concept « Bilan du mois », ADR requis (§5). Le suivi est **optionnel** : l'app reste utilisable sans jamais le saisir. |
| Public | **Commerçant, PME, entrepreneur.** Du vendeur de marché sans formation au gérant qui connaît « marge » et « charges fixes ». | Trois niveaux de lecture (§3), le vocabulaire s'adapte, les chiffres sont les mêmes. |

## 2. Principe directeur

**Un seul modèle, trois profondeurs.** Le même calcul sert le commerçant (« mon prix »), l'entrepreneur (« mes marges, mon seuil ») et le gérant (« écarts, trésorerie »). On ne construit pas trois produits : on révèle progressivement.

Règle de conception : toute notion de contrôle de gestion doit **(1) se brancher sur le prix, la marge ou le volume**, **(2) se dire en une phrase avec le chiffre de l'utilisateur**, **(3) avoir une action concrète** (« augmentez de 50 F », « renégociez à 600 F »).

## 3. Les trois niveaux de lecture

| Niveau | Pour qui | Ce qu'il voit | Vocabulaire |
|---|---|---|---|
| **1 · Mon prix** | Commerçant | Prix conseillé, verdict, « combien je gagne par vente » | « Ce que je garde », « mes frais du mois » |
| **2 · Mes marges** | Entrepreneur | Seuil, marge de sécurité, remise, coût cible, « et si ? », mix produits | « Marge », « charges fixes », « seuil de rentabilité » (avec « ? ») |
| **3 · Mon pilotage** | Gérant de PME | Bilan du mois, écarts prévu/réel, bénéfice vs argent en caisse | « Écart sur volume / prix / coût », « créances », « stock » |

Choix du niveau dans **Réglages** (et proposé à l'onboarding), modifiable à tout moment. Le niveau 1 reste l'écran actuel, sans changement. Un terme technique n'apparaît jamais seul : définition courte dans le « ? » existant (`content/`, E12).

## 4. Notions retenues, avec formules

Notation de `docs/03` : `D` coût direct unitaire, `Fx` charges fixes du mois, `V` volume mensuel, `f` frais de paiement, `P` prix HT, `CR` coût de revient.

### Bloc 1 — Connaître son vrai coût

**RG-13 (candidate) · Pertes / freinte.** Pour une ligne de coût direct avec un taux de perte `p` (0 à 50 %) : coût effectif `= coût ÷ (1 − p)`.
- Grand public : « Sur 100 achetés, combien se perdent ? » → « Chaque unité vendue vous coûte en réalité 1 111 F, pas 1 000 F ».
- Les pertes de **stock invendu** (périmé) s'ajoutent à la même ligne.
- Remplace la ligne libre « pertes et invendus » du prototype, qui ne se voyait pas dans le prix.

**RG-14 (candidate) · Amortissement du matériel** ⚖. Charge mensuelle `= prix du matériel ÷ durée de vie en mois`. C'est une charge **qui ne sort pas en argent** ce mois-ci mais qu'il faut prévoir pour racheter. Présentée comme une ligne de charges fixes avec l'aide : « Votre congélateur s'use : mettez de côté chaque mois ». Niveau 2.

**RG-15 (candidate) · Rémunération du propriétaire.** Déjà en tête des charges (Q-28). À renforcer au niveau 3 : séparer « mon salaire » du « bénéfice de l'entreprise ».

### Bloc 2 — Piloter son prix

**RG-16 (candidate) · Effet d'une remise.** Contribution unitaire `c = P × (1 − f) − D`. Pour une remise `r` en F par unité (`r < c`) : volume nécessaire pour gagner autant `= V × c ÷ (c − r)`. Si `r ≥ c` : « impossible, vous perdriez à chaque vente ».
- Exemple : prix 1 000 F, contribution 300 F, remise 100 F → ×1,5 : **50 % de ventes en plus**.

**RG-17 (candidate) · Coût cible.** Pour un prix de marché `C` (HT) et une marge souhaitée `m` : coût direct maximal `D_max = C × (1 − m − f) − Fx ÷ V`. Si `D_max < D` : « votre coût d'achat est trop haut de X F ; négociez ou changez de fournisseur ». À côté du prix concurrent (RG-10).

**RG-18 (candidate) · « Et si ? » (sensibilité).** Deux curseurs (coût direct ±, volume ±) et une ligne : « Si vos achats montent de 10 % : bénéfice de X à Y ». Recalcul pur du moteur, aucune nouvelle formule.

**RG-19 (candidate) · Seuil de rentabilité détaillé.** En plus de `RG-07` : seuil en CA (`seuil × P`), en jours de vente (`⌈seuil ÷ V × 30⌉`), **marge de sécurité** `= (V − seuil) ÷ V`. Phrase : « Vous pouvez perdre 30 % de vos ventes avant de perdre de l'argent. » (Formules de la maquette, avec frais de paiement en plus.)

### Bloc 3 — Plusieurs produits

**RG-20 (candidate) · Contribution par produit.** Pour chaque prix enregistré : `contribution × volume`. Part de chaque produit dans la couverture des charges ; **marge moyenne pondérée** `= Σ(contribution × V) ÷ Σ(P × V)`. Phrases : « Le produit A attire, le B paie votre loyer. » Dépend de « Mon activité » (Q-27).

### Bloc 4 — Projection et réel

**RG-21 (candidate) · Projection sur 12 mois (N6).** Saisie par mois en **unités** ou en **% du volume de base** (Q-32). Sortie : CA, coûts, résultat par mois, totaux, premier mois bénéficiaire. Fonction pure du moteur.

**RG-22 (candidate) · Bilan du mois (le réel).** Quatre à six saisies, tout optionnel sauf les ventes :

| Saisie | Question en clair |
|---|---|
| `Q1` quantité vendue | « Combien en avez-vous vendu ? » |
| `P1` prix moyen réellement obtenu | « À quel prix en moyenne ? » (préremplie avec le prix prévu) |
| `D1` coût direct réel par unité | « Vos achats vous ont coûté combien par unité ? » (préremplie) |
| `F1` charges du mois | « Combien avez-vous dépensé en charges ? » |
| Reste à encaisser | « Combien vos clients vous doivent-ils ? » (niveau 3) |
| Valeur du stock restant | « Combien vaut ce qui reste en rayon ? » (niveau 3) |

**RG-23 (candidate) · Écarts prévu / réel (décomposition exacte).** Résultat `R = Q × (P(1−f) − D) − F`. L'écart de résultat se décompose **sans reste** :

`ΔR = ΔQ × c₀ + Q₁ × ΔP × (1−f) − Q₁ × ΔD − ΔF`

(`c₀` contribution unitaire prévue, `Δ` = réel − prévu.) Quatre phrases : « Vous avez vendu 10 de moins : −3 000 F. Vous avez vendu moins cher : −4 500 F. Vos achats ont coûté plus : −1 800 F. Vos charges ont augmenté : −1 000 F. »
- Vérifié sur un exemple : prévu 10 000 F, réel −300 F, écart −10 300 F = −3 000 − 4 500 − 1 800 − 1 000.
- Le **premier poste** est mis en avant avec une action (« le prix de vente moyen est trop bas : remontez-le »).

**RG-24 (candidate) · Bénéfice ≠ argent en caisse (niveau 3).** `Variation de trésorerie ≈ résultat − hausse des créances − hausse du stock + amortissement` ⚖. Phrase : « Vous avez gagné 200 000 F sur le papier, mais 150 000 F sont chez vos clients : il vous reste 50 000 F en caisse. » Approximation assumée et signalée ; pas un tableau de trésorerie comptable.

### Écartées pour l'instant

Sections homogènes, délai de récupération d'un investissement, taux d'utilisation de la capacité, TVA déductible détaillée ⚖, tarification psychologique. À reprendre après retour des utilisateurs.

## 5. Architecture : ce que « simuler + suivre » change

| Élément | Avant | Après (proposition) |
|---|---|---|
| Modèle | `Calcul` (hypothèses, prévu) | `Calcul` inchangé + **`Bilan`** : `{ id, calculId, mois (AAAA-MM), vendu, prixMoyen, coutDirect, charges, creances?, stock?, note? }` |
| Stockage | 3 stores + « Mon activité » | + 1 store `bilans`, validé par zod, `schema` versionné, derrière `StorageAdapter` (ADR-0012) |
| Moteur | analyse d'un prix | + fonctions pures : pertes, remise, coût cible, seuil détaillé, projection, **écarts**. Reste **sans dépendance** et à 100 % de couverture (L-18) |
| Sauvegarde JSON | prix seulement | version 2 : ajoute les bilans ; **un fichier v1 doit toujours s'importer** |
| Navigation | Accueil · Calculer · Mes prix · Comprendre · Réglages | Le bilan vit dans la **fiche d'un prix** (onglet « Suivi ») et dans « Mon activité » (vue d'ensemble). **Pas de 6e entrée** de navigation. |
| Accueil | reprendre, derniers prix | + rappel doux en début de mois : « Faites votre bilan de [mois] (1 minute) » |
| Données | prix, coûts | + **ventes réelles** : plus sensible que des hypothèses. Rien ne quitte l'appareil ; rappeler que l'export contient ces chiffres. |

**ADR à rédiger après validation** (recommandation d'abord, L-08) : *« Modèle de suivi du réel (Bilan) et migration de schéma v2 »*. Numéro : lire `docs/adr/README.md` avant (L-14), 0016 est le prochain probable.

## 6. Découpage en lots proposé

| Lot | Contenu | Dépend de | Risque |
|---|---|---|---|
| **A** (docs/20) | TVA modifiable, marge en montant fixe | — | faible |
| **B** (docs/20) | Frais variables, charges suggérées | — | faible |
| **C** (docs/20) | Matières premières avec unité et rendement | — | moyen |
| **G1** | Pertes (RG-13), remise (RG-16), coût cible (RG-17), « et si ? » (RG-18), seuil détaillé (RG-19) | A | faible, surtout de l'affichage |
| **G2** | Niveaux de lecture (Réglages), vocabulaire adaptatif, glossaire étendu | G1 | moyen (contenu à valider) |
| **G3** | Projection 12 mois (RG-21), contribution par produit (RG-20) | G1, Q-27 | moyen |
| **G4** | Bilan du mois, écarts (RG-22, 23), trésorerie (RG-24) | ADR, schéma v2 | **élevé** |

Ordre recommandé : **A → G1 → B → C → G2 → G3 → G4**. G1 donne vite de la valeur « contrôle de gestion » avec peu de code ; G4 est le plus structurant et attend l'ADR.

## 7. Risques et réserves

| ID | Risque | Mesure |
|---|---|---|
| R7 | **Trop de notions** : l'app devient lourde pour le commerçant | Niveau 1 inchangé par défaut ; tout le reste derrière un niveau ou un « ? » |
| R8 | **Fausse précision** : la trésorerie et les écarts sont des approximations | Mots « environ », limites écrites dans l'aide, validation par la comptable ⚖ |
| R9 | **Saisie du réel abandonnée** (trop de travail) | Champs préremplis, 1 minute, jamais bloquant, rappel doux, pas de culpabilisation |
| R10 | **Données du réel** exposées (téléphone partagé, export) | Rien en réseau ; aide sur l'export ; pas de chiffrement tant qu'il n'y a pas de compte (docs/19), à revoir en V2 |
| R11 | Divergence prévu/réel quand on **modifie un prix après coup** | Le bilan garde une copie des hypothèses du mois (instantané), pas une référence vivante |
| R12 | Textes et formules non validés par un comptable | Tout est marqué « à valider » ; relecture ⚖ avant publication |

## 8. Questions à trancher

| ID | Question | Recommandation |
|---|---|---|
| Q-37 | Périmètre du lot G1 : les cinq notions (pertes, remise, coût cible, « et si ? », seuil détaillé) sont-elles toutes retenues ? | Oui. |
| Q-38 | Niveaux : choix explicite à l'onboarding, ou l'app s'adapte à l'usage (les écrans avancés se débloquent) ? | Choix explicite, modifiable ; pas de déblocage automatique (imprévisible). |
| Q-39 | Le bilan est-il rattaché à **un prix** (produit) ou à **toute l'activité** ? | Par prix d'abord (ventes et coûts de ce produit), charges au niveau de l'activité (« Mon activité »). |
| Q-40 | Trésorerie (RG-24) : dans le périmètre initial ou après le retour des utilisateurs ? | Après ; le plus approximatif et le plus exposé aux erreurs fiscales ⚖. |
| Q-41 | Cadence du suivi : mensuelle seulement, ou aussi hebdomadaire (commerçant de marché) ? | Mensuelle au départ ; hebdomadaire à étudier avec des utilisateurs. |
| Q-42 | Validation des formules et des textes : par qui, et avant ou après le code ? | La comptable valide les formules **avant** le code (SDD) ; les textes après maquette. |

## 9. Prochaines étapes

1. Valider Q-30 à Q-42 (cette liste prolonge celle de docs/20).
2. Reporter les questions dans `docs/08` et les règles retenues dans `docs/03`, avec vecteurs de test.
3. Rédiger l'ADR du bilan (G4) avant d'y toucher.
4. Démarrer par le lot A, puis G1.
