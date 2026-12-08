# 23 — Recette : cas à tester par le propriétaire

> Comment s'en servir : lancer `just dev` (ou `cd src && pnpm --filter @prix-malin/app dev`), ouvrir l'adresse affichée, **idéalement sur le téléphone** (Galaxy A55) **et** sur PC. Pour chaque cas : suivre les étapes, comparer au résultat attendu, cocher la case et noter ce que tu observes. Les captures automatiques de Playwright sont dans `docs/recette/captures/<lot>/` (elles montrent une animation en cours : un décalage visuel n'est pas forcément un défaut).
>
> Statut : ☐ à tester · ✅ conforme · ❌ non conforme · ⚠️ conforme avec remarque.
> **Repartir d'un navigateur propre pour chaque lot** (Réglages → effacer mes données, ou fenêtre privée), sauf si le cas dit de garder les données.

Données de référence utilisées partout (« bissap », docs/03) : Je fabrique · coût direct **210** · charges fixes **220 000** · ventes par mois **2 000** → prix conseillé **450 F** (marge 25 %, Mobile Money 1 %, arrondi 25 F).

---

## Lot A — TVA modifiable et marge en montant fixe

État : **livré, à tester** (tests 515 + 68 verts, Playwright 360 px et 1280 px passés, sans erreur console). Règles : RG-06 (taux), RG-25 (montant).

| ID | Étapes | Résultat attendu | Statut | Observations |
|---|---|---|---|---|
| A-01 | Calculer → saisir le bissap (210 / 220 000 / 2 000) | Prix conseillé **450 F**. Sous « Votre marge et le marché », un choix **En % / En F** est visible, **En %** sélectionné. | ☐ | |
| A-02 | Choisir **En F** | Les pastilles 10-40 % disparaissent ; un champ « Montant que vous gardez par vente » apparaît. La ligne « Ce que vous gardez » affiche « 0 F ». | ☐ | |
| A-03 | Saisir **150** dans le champ | Prix **475 F** (coût de revient 320 F + 150 F, frais 1 %, arrondi à 25). « Ce que vous gardez » : **150 F**. Dans la composition, la marge est d'environ **150,25 F**. | ☐ | |
| A-04 | Repasser en **En %** | Prix **450 F**. Repasser en **En F** : le champ montre toujours **150**. | ☐ | |
| A-05 | En F, saisir **0** | Prix d'équilibre (aucun gain par vente) ; le résultat reste cohérent et le verdict ne dit pas « bénéfice » à tort. | ☐ | |
| A-06 | Activer **Ajouter la TVA (18 %)** (en F ou en %, au choix) | Un champ **Taux de TVA** apparaît, valeur **18**. Prix HT 450 → « Prix TTC : **531 F** ». | ☐ | |
| A-07 | Mettre le taux à **10** | « Prix TTC : **495 F** » ; le libellé de l'interrupteur devient « Ajouter la TVA (10 %) ». | ☐ | |
| A-08 | Mettre le taux à **0**, puis à **40** | À 0 : TTC = HT. À 40 : le taux est ramené à **30**. Pas d'erreur ni d'écran blanc. | ☐ | |
| A-09 | Choisir l'affichage **TTC** avec TVA 10 % | Le prix principal est le TTC (arrondi au pas choisi) et le HT s'affiche en dessous. | ☐ | |
| A-10 | Recharger la page (F5) | Mode de marge, montant et taux de TVA sont **conservés**. | ☐ | |
| A-11 | Enregistrer le prix, aller dans « Mes prix », le rouvrir | Mêmes réglages retrouvés (montant, taux de TVA). | ☐ | |
| A-12 | Téléphone 360 px : activer la TVA | **Pas de défilement horizontal** ; le prix « 450 F CFA HT » passe à la ligne au lieu de déborder (défaut corrigé pendant ce lot). | ☐ | |
| A-13 | Ouvrir l'écran avec un prix enregistré **avant** ce lot (si tu en as) | Il s'ouvre normalement : TVA à 18 %, marge en %. | ☐ | |

**Hors de ce lot (noté pour la suite)** : le taux de TVA **par défaut dans Réglages** (Q-34) n'est pas encore là : chaque prix démarre à 18 %. Ajouté dans le lot de correction.

**Observation de rendu déjà vue sur la capture** (existant, non lié au lot A) : à 360 px, le pourcentage au centre du demi-cercle (« 31,6 % ») paraît coupé pendant l'animation. À confirmer à l'œil, une fois l'animation finie.

---

## Lot G1 — Piloter mon prix (pertes, seuil, remise, coût cible, « et si ? »)

État : **livré, à tester** (tests 538 + 98 verts, couverture du moteur 100 %, Playwright 360 px et 1280 px passés). Règles : RG-13, RG-16 à RG-19. Les textes sont **provisoires** et à valider par la comptable.

Sur l'écran Calculer, une fois le prix affiché : sous « Enregistrer / Partager », une barre **« Piloter mon prix »** (repliée).

| ID | Étapes | Résultat attendu | Statut | Observations |
|---|---|---|---|---|
| G1-01 | Saisir le bissap, ouvrir **Piloter mon prix** | La barre se déplie avec 5 blocs : seuil, pertes, remise, coût d'achat à viser, « et si… ». | ☐ | |
| G1-02 | Lire « Seuil de rentabilité » | « 935 ventes par mois, soit 420 750 F de ventes (environ 15 jours)… Vous pouvez perdre 53 % de vos ventes avant de perdre de l'argent. » | ☐ | |
| G1-03 | Pertes : choisir **10 %** | « Chaque unité vendue vous coûte en réalité 233,33 F, au lieu de 210 F. » Le **prix monte** (≈ 475 F) et la composition change. | ☐ | |
| G1-04 | Pertes : revenir à **Aucune** | Prix de retour à 450 F ; le texte invite à indiquer les pertes. | ☐ | |
| G1-05 | Remise : choisir **10 %** | « …il faut vendre 2 467 par mois pour gagner autant qu'avant, soit 23 % de ventes en plus. » | ☐ | |
| G1-06 | Remise : choisir **50 %** | Un très grand nombre de ventes en plus (≈ 1 747 %) ; pas de blocage ni de calcul absurde. Est-ce compréhensible pour toi ? | ☐ | |
| G1-07 | Coût d'achat à viser **sans** prix concurrent | Message : indiquer le prix du concurrent dans « Votre marge et le marché ». | ☐ | |
| G1-08 | Saisir un concurrent à **400** (dans « Votre marge et le marché ») | « …votre coût direct ne doit pas dépasser 186 F. Il est de 210 F : négociez 24 F de moins, ou changez de fournisseur. » | ☐ | |
| G1-09 | Concurrent à **500** | « …peut aller jusqu'à 260 F… vous avez de la marge. » | ☐ | |
| G1-10 | Concurrent à **100** | « …vos charges ne sont pas couvertes, même sans coût d'achat… » | ☐ | |
| G1-11 | Et si : achats **+10 %** | « Bénéfice du mois : de 251 000 F à 209 000 F. » | ☐ | |
| G1-12 | Et si : ventes **−20 %**, puis les deux ensemble | 156 800 F ; puis 123 200 F. | ☐ | |
| G1-13 | Et si : ventes **−30 %** avec achats **+20 %** | Le texte dit « Vous perdriez de l'argent » seulement si le résultat est négatif. | ☐ | |
| G1-14 | Passer en **Mon prix** à 400 F | Le pilotage se calcule sur **ce prix** (remise, seuil, et si…). | ☐ | |
| G1-15 | Recharger la page | La part de pertes choisie est **conservée** ; remise et « et si » repartent de zéro (exploration). | ☐ | |
| G1-16 | Téléphone 360 px, panneau ouvert | Aucun défilement horizontal ; les pastilles passent à la ligne ; textes lisibles. | ☐ | |
| G1-17 | Les mots sont-ils clairs pour un commerçant ? | Note ici les formulations à changer (« contribution », « seuil »…). | ☐ | |

---

## Lot B — Frais par vente et charges suggérées

État : **livré, à tester** (tests 551 + 98 verts, Playwright 360 px et 1280 px passés). Règles : RG-26, RG-27.

Sur l'écran Calculer, dans « Vos chiffres », sous les coûts directs : une barre **« Ajouter des frais par vente »**.

| ID | Étapes | Résultat attendu | Statut | Observations |
|---|---|---|---|---|
| B-01 | Saisir le bissap, ouvrir **Ajouter des frais par vente** | Explication courte et bouton « Ajouter un frais ». Rien n'est ajouté tant qu'on ne clique pas. | ☐ | |
| B-02 | Ajouter un frais « Transport », **30** F, **Par vente** | Prix **475 F** ; « Frais par vente : 30 F ». | ☐ | |
| B-03 | Ajouter un 2e frais « Gaz », **40 000**, **Par mois** | « Frais par vente : **50 F** » (30 + 40 000 ÷ 2 000). | ☐ | |
| B-04 | Changer les ventes par mois (2 000 → 4 000) | Le frais mensuel passe à 10 F par vente (total 40 F) : le calcul suit le volume. | ☐ | |
| B-05 | Supprimer les deux frais | Retour à **450 F**. | ☐ | |
| B-06 | Avec un frais, activer **Pertes 10 %** (Piloter mon prix) | La perte s'applique au coût d'achat (210 F → 233,33 F) mais **pas** au frais de transport. | ☐ | |
| B-07 | Recharger la page | Les frais sont conservés, la barre est dépliée. | ☐ | |
| B-08 | « Détailler mes charges » en **Je fabrique** | Pastilles : Ma rémunération, Loyer, Électricité, Eau, Téléphone, Transport, Aide ou salarié, **Internet, Publicité, Assurance, Frais bancaires, Patente et taxes, Usure du matériel, Énergie de production**. | ☐ | |
| B-09 | Même chose en **Achat-revente** | Pas d'« Énergie de production » ni d'« Usure du matériel ». | ☐ | |
| B-10 | En **Prestation** | « Usure du matériel » présent, pas « Énergie de production ». | ☐ | |
| B-11 | Téléphone 360 px avec 2 frais et les charges détaillées | Aucun défilement horizontal (défaut trouvé et corrigé pendant ce lot). | ☐ | |
| B-12 | Les libellés « frais par vente » / « par mois » sont-ils clairs ? | Note ici ce qui t'arrête. | ☐ | |

---

## Lot C — Matières premières (« Je fabrique »)

État : **livré, à tester** (Playwright 360 px et 1280 px passés). Règle : RG-28. Pas de type « restauration » (Q-36) : rangé dans « Je fabrique ».

Dans « Vos chiffres », sous les coûts directs, pour **Je fabrique** seulement : **« Ajouter mes matières premières »**.

| ID | Étapes | Résultat attendu | Statut | Observations |
|---|---|---|---|---|
| C-01 | Je fabrique : saisir le bissap, ouvrir les matières premières | Explication courte et bouton « Ajouter une matière ». | ☐ | |
| C-02 | Passer en **Achat-revente** | La barre des matières **disparaît**. Repasser en « Je fabrique » : elle revient avec ses données. | ☐ | |
| C-03 | Ajouter « Sucre », **25 000** F, unité **sac**, **400** unités produites | « Coût par unité : **62,5 F** ». Le coût direct monte (210 + 62,5) et le prix passe à **525 F**. | ☐ | |
| C-04 | Taper une unité libre (« régime ») au lieu d'une pastille | L'unité libre est acceptée et affichée. | ☐ | |
| C-05 | Laisser « unités produites » à **0** | La matière n'est pas encore comptée (pas d'erreur, pas de « infini »). | ☐ | |
| C-06 | Vider le coût direct (210) et garder seulement la matière | Un prix est calculé quand même (250 F avec 220 000 de charges et 2 000 ventes). | ☐ | |
| C-07 | Activer **Pertes 10 %** (Piloter mon prix) | La perte s'applique aussi à la matière (62,5 → 69,44 F). | ☐ | |
| C-08 | Ajouter 2 matières, supprimer la première | « Matières par unité » se recalcule ; la numérotation (« matière 1 ») reste cohérente. | ☐ | |
| C-09 | Recharger la page | Matières conservées, barre dépliée. | ☐ | |
| C-10 | Téléphone 360 px | Aucun défilement horizontal ; pastilles d'unités à la ligne. | ☐ | |
| C-11 | Le vocabulaire (« unités produites avec cet achat ») est-il clair pour une fabricante de jus, de pagnes, de pain ? | Note ici ce qu'il faut reformuler. | ☐ | |

---

## Lot G2 — Niveaux de lecture et TVA par défaut

État : **livré, à tester** (Playwright 360 px et 1280 px passés). Q-34, Q-38.

**Important pour tes tests des lots G1 et G3** : le pilotage (« Piloter mon prix »), la projection et « Qui paie mes charges ? » n'apparaissent **qu'au niveau 2 ou 3**. Au niveau 1 (par défaut), un lien « Plus d'outils : marges, remise, seuil… » les débloque.

| ID | Étapes | Résultat attendu | Statut | Observations |
|---|---|---|---|---|
| G2-01 | Réglages → « Niveau de détail » | Trois pastilles : **Mon prix · Mes marges · Mon pilotage**, la première choisie, avec une phrase d'explication. | ☐ | |
| G2-02 | Calculer (niveau 1) avec le bissap | Pas de « Piloter mon prix » ; un lien « Plus d'outils : marges, remise, seuil… » sous Enregistrer/Partager. | ☐ | |
| G2-03 | Toucher ce lien | « Piloter mon prix » et « Projeter mes 12 mois » apparaissent ; le lien disparaît. Réglages indique « Mes marges ». | ☐ | |
| G2-04 | Réglages → choisir **Mon prix** | Les outils disparaissent de Calculer ; **aucune donnée n'est perdue** (pertes, frais, matières gardés). | ☐ | |
| G2-05 | Recharger la page | Le niveau choisi est conservé. | ☐ | |
| G2-06 | Réglages → « TVA » : mettre **10** | Sur Calculer, activer la TVA propose **10** comme taux. Un prix déjà à 18 % n'est pas modifié. | ☐ | |
| G2-07 | Téléphone 360 px, Réglages | Les trois pastilles passent à la ligne, aucun défilement horizontal. | ☐ | |
| G2-08 | Les noms des niveaux et leurs phrases te parlent-ils ? | Propose d'autres mots. | ☐ | |

---

## Lot G3 — Projection sur 12 mois et « Qui paie mes charges ? » (niveau 2 ou plus)

État : **livré, à tester** (tests 607 + 108 verts, Playwright 360 px et 1280 px passés). Règles : RG-20, RG-21.

| ID | Étapes | Résultat attendu | Statut | Observations |
|---|---|---|---|---|
| G3-01 | Niveau 2, bissap, ouvrir **Projeter mes 12 mois** | 12 lignes « Mois 1 … Mois 12 » à **100 %** ; résumé : « 10 800 000 F de ventes, résultat **3 012 000 F**… Premier mois bénéficiaire : le mois 1. » | ☐ | |
| G3-02 | Mettre le mois 1 à **0** | Mois 1 : **−220 000 F** ; premier mois bénéficiaire : le mois 2. | ☐ | |
| G3-03 | Passer en **En ventes** | Les valeurs deviennent 2 000 (et le mois 1 reste 0) ; le résultat annuel ne change pas. | ☐ | |
| G3-04 | Mettre tous les mois à **5** (ventes) | « Aucun mois ne dégage de bénéfice avec ces ventes. » | ☐ | |
| G3-05 | « Même chose chaque mois » | Toutes les lignes reviennent au volume habituel. | ☐ | |
| G3-06 | Saisir un mois à **150 %** (saisonnalité) | Ce mois dégage un résultat plus élevé ; le total annuel augmente. | ☐ | |
| G3-07 | Avec la TVA active en **TTC** | La projection reste en HT cohérent (le CA affiché est HT). | ☐ | |
| G3-08 | Recharger la page | Les 12 valeurs saisies sont conservées. | ☐ | |
| G3-09 | Enregistrer deux produits différents, ouvrir **Mon activité** (niveau 2) | « Qui paie mes charges ? » : produits classés par contribution mensuelle, avec leur part en %, et la phrase « sur 100 F de ventes, il vous reste X F avant vos charges fixes ». | ☐ | |
| G3-10 | Même page au niveau 1, ou sans prix enregistré | La section n'apparaît pas. | ☐ | |
| G3-11 | Téléphone 360 px | Aucun défilement horizontal dans la projection (12 lignes) ni dans la liste des produits. | ☐ | |
| G3-12 | Le mot « contribution » / la phrase « avant vos charges fixes » est-il clair ? | Propose une formulation. | ☐ | |

---

## Lot G4 — Bilan du mois (réel) et écarts

Préparation : Réglages → niveau « Mon pilotage ». Enregistrer le bissap de docs/03 (210 F, charges 220 000 F, 2 000 ventes, 450 F).

| ID | Étapes | Attendu | Statut | Observations |
|---|---|---|---|---|
| G4-01 | Niveau « Mes marges », ouvrir **Mon activité** | Aucune section « Bilan du mois ». | ☐ | |
| G4-02 | Niveau « Mon pilotage », ouvrir Mon activité | La section **Bilan du mois** apparaît. | ☐ | |
| G4-03 | Sans aucun prix enregistré | Message « Enregistrez d'abord un prix… ». | ☐ | |
| G4-04 | Avant de remplir les 4 champs | Le bouton **Enregistrer le bilan** est grisé. | ☐ | |
| G4-05 | Saisir 1 500 ventes, 400 F, coût 230 F, charges 230 000 F, enregistrer | Une carte apparaît : Prévu, Réel, **Écart**, et 4 causes (Ventes, Prix pratiqué, Coût d'achat, Charges du mois). | ☐ | |
| G4-06 | Vérifier : la somme des 4 causes | Égale l'écart affiché. | ☐ | |
| G4-07 | Ressaisir le même mois | Le bilan est **remplacé**, pas dupliqué. | ☐ | |
| G4-08 | Modifier ensuite le prix enregistré | Le bilan déjà saisi **ne change pas** (prévu figé). | ☐ | |
| G4-09 | Supprimer un bilan (corbeille) | Il disparaît. | ☐ | |
| G4-10 | Recharger (F5) | Les bilans sont conservés. | ☐ | |
| G4-11 | Réglages → Exporter, puis Importer sur un autre navigateur | Message « 1 bilan importé » ; réimporter n'en ajoute pas. | ☐ | |
| G4-12 | Importer une ancienne sauvegarde (sans bilans) | Elle s'importe normalement. | ☐ | |
| G4-13 | À 360 px de large | Rien ne déborde, les chiffres restent lisibles. | ☐ | |
| G4-14 | « Effacer toutes mes données » | Les bilans sont effacés aussi. | ☐ | |

