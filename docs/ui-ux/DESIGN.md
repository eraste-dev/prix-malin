---
version: alpha
name: Prix Malin
description: >-
  Conseiller de prix de vente pour petits commerçants en Côte d'Ivoire. Chaleureux, sobre,
  rassurant sur l'argent. Terre et sauge : un terracotta d'action, un vert sauge de résultat,
  des neutres chauds.
colors:
  light:
    background: "#F4F4F5"
    surface: "#FFFFFF"
    on-surface: "#241915"
    on-surface-muted: "#5B5958"
    primary: "#B84A2E"
    on-primary: "#FFFFFF"
    secondary: "#2F4F43"
    on-secondary: "#FFFFFF"
    muted: "#EAEAEC"
    border: "#DCDCE0"
    input: "#85858C"
    positive: "#2F4F43"
    danger: "#A8321F"
    hero: "#1B1512"
    on-hero: "#F4EBE2"
  dark:
    background: "#1B1512"
    surface: "#261D19"
    on-surface: "#F4EBE2"
    on-surface-muted: "#B7A99E"
    primary: "#E07B5F"
    on-primary: "#1B1512"
    secondary: "#2F4F43"
    on-secondary: "#F4EBE2"
    muted: "#31261F"
    border: "#3A2E27"
    input: "#86766A"
    positive: "#8FC3AB"
    danger: "#F08A76"
typography:
  display:
    fontFamily: Outfit
    fontSize: 3.75rem
    fontWeight: 300
    lineHeight: 1
    fontFeature: '"tnum"'
  headline:
    fontFamily: Outfit
    fontSize: 2.25rem
    fontWeight: 300
    lineHeight: 1.15
  title:
    fontFamily: Outfit
    fontSize: 1.25rem
    fontWeight: 300
    lineHeight: 1.3
  body-md:
    fontFamily: Outfit
    fontSize: 1rem
    fontWeight: 500
    lineHeight: 1.5
  body-sm:
    fontFamily: Outfit
    fontSize: 0.875rem
    fontWeight: 500
    lineHeight: 1.4
  label:
    fontFamily: Outfit
    fontSize: 1rem
    fontWeight: 600
    lineHeight: 1.4
  amount-input:
    fontFamily: Outfit
    fontSize: 1.25rem
    fontWeight: 500
    lineHeight: 1.2
    fontFeature: '"tnum"'
rounded:
  sm: 10px
  md: 12px
  lg: 16px
  xl: 20px
  card: 24px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 20px
  xl: 24px
  2xl: 32px
  3xl: 48px
  screen-bottom: 128px
motion:
  instant:
    duration: 80ms
    timingFunction: ease-out
  fast:
    duration: 160ms
    timingFunction: ease-out
  base:
    duration: 240ms
    timingFunction: ease-out
  slow:
    duration: 360ms
    timingFunction: ease-out
  emphasis:
    duration: 500ms
    timingFunction: ease-out
components:
  button-primary:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.on-primary}"
    rounded: "{rounded.full}"
    height: 48px
  card:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.on-surface}"
    rounded: "{rounded.card}"
    padding: 20px
  card-result:
    backgroundColor: "{colors.light.secondary}"
    textColor: "{colors.light.on-secondary}"
    rounded: "{rounded.card}"
    padding: 20px
  field-input:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.on-surface}"
    typography: "{typography.amount-input}"
    rounded: "{rounded.md}"
    height: 48px
  nav-pill:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.on-surface-muted}"
    rounded: "{rounded.full}"
    padding: 6px
  nav-item-active:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.on-primary}"
    rounded: "{rounded.full}"
    height: 56px
  theme-button:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.on-surface}"
    rounded: "{rounded.full}"
    size: 48px
  theme-card-selected:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.on-primary}"
    rounded: "{rounded.card}"
    height: 96px
  segmented:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.on-surface}"
    rounded: "20px (conteneur), 16px (option)"
    padding: 3px
  segmented-item-on:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.on-primary}"
    rounded: "20px (conteneur), 16px (option)"
    height: 40px
---

# Prix Malin — DESIGN.md

**Référence unique de l'interface.** Ce fichier fixe les valeurs (jetons) et dit pourquoi. Il sert de garde-fou contre la dérive : **on change ici d'abord, puis le code** ([`styles.css`](../../src/clients/app/src/styles.css) applique ces jetons). Il évolue, mais jamais en silence : toute modification de valeur est relue (`designmd diff`) et notée dans « Journal ».

Format : spécification [DESIGN.md de Google Labs](https://github.com/google-labs-code/design.md) (version alpha, le format peut changer). Statut des valeurs : **proposées**, validées par le propriétaire pour la palette ; le reste à valider avec les écrans.

Fichiers liés : [README ui-ux](README.md) (inspirations), [07 Brief UX](../07-brief-ux.md), [15 Écrans](../15-ecrans.md), [16 Responsive et mouvement](../16-responsive-et-mouvement.md), [17 Leçons](../17-lecons-apprises.md), [ADR-0010](../adr/0010-bibliotheque-ui-shadcn.md).

## Overview

Produit financier pour un public non technicien : la **confiance et la sobriété** passent avant l'effet. Les formes sont douces (grands arrondis, pilules), les chiffres sont grands et légers, l'espace est généreux. Ton visuel : chaleureux et terrien, jamais « banque » ni « jeu ».

- **Inspirations** ([README](README.md)) : en-tête avec date discrète puis gros titre léger ; cartes aux grands arrondis ; barre de navigation flottante en pilule ; contrôle segmenté sombre. On reprend **le style, jamais le contenu** (santé, photos, prénoms).
- **Pas de compte, pas de photo d'utilisateur** : « Bonjour » sans prénom.
- **Un seul écran de saisie à la fois sur mobile** ; le mobile est la référence ([16](../16-responsive-et-mouvement.md)).
- **Bibliothèque** : shadcn/ui (Tailwind + Radix). Les composants se personnalisent par les jetons, pas par du CSS écrit à la main ([L-01](../17-lecons-apprises.md)).

## Colors

**Deux couleurs de marque** et des neutres chauds. Aucune troisième couleur d'accent sans décision du propriétaire.

- **Primary — terracotta** (`#B84A2E`, sombre `#E07B5F`) : l'**action** (boutons), l'**onglet actif**, les **repères**. Réservé : ne jamais couvrir de grandes surfaces ni signaler un état normal, car il tire vers le rouge et pourrait passer pour une alerte.
- **Positive — vert sauge** (`#2F4F43` en clair, **`#8FC3AB` en sombre**) : la couleur **ciblée** du « bénéfice » : la part de marge du graphique, plus tard le verdict. Sur un fond neutre, en texte ou en trait, jamais en grande surface. La sauge d'origine ne fait que 2,0 sur fond sombre, d'où la version éclaircie.
- **Secondary — sauge de surface** (`#2F4F43`) : reste disponible comme surface portant du texte clair ; **la carte résultat n'en fait plus usage** (fond neutre `muted`, voir Components).
- **Neutrals** (2026-12-07) : **gris doux** `background` `#F4F4F5` et `muted` `#EAEAEC`, **blanc** `surface`, **encre chaude** `on-surface` `#241915`, atténué `#5B5958`, filet `#DCDCE0`. Le sable `#F6EFE7` est abandonné : trop présent sur de grandes surfaces. **Le terracotta reste l'unique chaleur** de l'écran ; en sombre, les neutres chauds ne changent pas pour l'instant. Contrastes : encre/fond 15,6 ; atténué/fond 6,3, /muted 5,8, /carte 7,0 ; blanc/terracotta 5,2 ; terracotta/fond 4,7.
- **Danger** : erreur de saisie bloquante et **action destructive** d'une boîte de confirmation.
- **Contour de champ** (`input` `#85858C`, sombre `#86766A`) : bordure des champs et fond de l'interrupteur éteint, **≥ 3 contre le fond et les cartes** (WCAG 1.4.11). Distinct de `border`, réservé aux filets décoratifs.
- **Hero** (`hero` `#1B1512`, `on-hero` `#F4EBE2`, identiques en clair et en sombre) : la scène sombre de l'Accueil, sous la vidéo ou l'image, et le texte posé dessus (contraste 15,3). Réservé au hero et à la barre du haut tant qu'elle le survole ; jamais une surface ailleurs.

Contrastes contrôlés (AA) : texte/fond 15,0 ; atténué/fond 5,7 ; blanc/terracotta 5,2 ; blanc/sauge 9,0 ; **sur la carte résultat (blanche)** : encre 15,0, atténué 6,4, sauge `positive` 9,0 ; en sombre : encre 14, atténué 7,0, `positive` 8,2 ; **éléments graphiques ≥ 3** (encre 50 % sur la carte : 3,4 en clair, 4,4 en sombre) ; sombre : texte/fond 15,3, atténué 7,9, fond/terracotta 6,2. **Toute nouvelle paire se contrôle** (`designmd lint`) en clair et en sombre ([L-22](../17-lecons-apprises.md)).

L'information ne passe **jamais par la couleur seule** : un verdict a une icône et un texte (RES-04). Thème **système par défaut**, bascule manuelle clair / sombre dans Réglages (EXG-51) ; les deux thèmes se pensent ensemble dès qu'on ajoute un jeton.

## Typography

Une famille : **Outfit** (variable, libre de droits), **auto-hébergée**, sous-ensemble latin + latin étendu (47 Ko au total, NFR-04). Aucune police externe bloquante.

- **Display** (le prix) et **Headline** : poids **léger (300)**, taille ≥ 36 px. Le poids léger est **réservé aux grands textes** : au soleil et sur écran modeste, un texte fin est illisible.
- **Corps** : poids moyen (500), **≥ 16 px** (NFR-07). Libellés en 600.
- **Chiffres tabulaires** partout où des montants s'alignent ou se mettent à jour (`tnum`). Unité (« F CFA ») en petit, à côté du grand chiffre.
- Le texte **suit le réglage de taille du navigateur** : aucune taille fixe sur `html`. **Aucun texte sous 16 px**, composants shadcn compris.

## Layout

- **Mobile d'abord**, largeur de contenu ≤ 560 px, marges de 20 px, zones sûres respectées (`env(safe-area-inset-*)`). Tablette et PC réduisent les étapes ; elles n'agrandissent pas les éléments ([16](../16-responsive-et-mouvement.md)).
- **Points de rupture** (Tailwind `md` 768 px, `lg` 1024 px) : la colonne de contenu partagée (`Layout` dans `App.tsx`) s'élargit par paliers — `max-w-xl` (576 px, mobile) → `md:max-w-2xl` (672 px) → `lg:max-w-3xl` (768 px) — sans jamais agrandir le texte ni les cibles (toujours 16 px, toujours 44 px) : c'est de la respiration, pas une nouvelle mise en page. **Calculer** seul va plus loin à `lg` (`lg:max-w-[1200px]`, la largeur maximale de contenu du [doc 16](../16-responsive-et-mouvement.md) « Règles de grille » — au-delà, centré, pour ne pas laisser de grandes bandes vides sur un écran large) pour ouvrir les **deux zones** de la colonne « Étendue » (RSP-02) : saisies à gauche, résultat **collé en haut à droite** (`sticky`) qui se met à jour sans défiler ni changer de page. **Mes prix** gagne une grille de deux colonnes à partir de `md` (voir « Mes prix » ci-dessous). La navigation principale passe en barre fixe **en haut** à `lg` (voir « Navigation principale ») : la colonne de contenu gagne `lg:pt-24` (place sous la barre) et perd l'essentiel de son `pb-32` mobile (`lg:pb-16`), qui n'a plus de pilule flottante à dégager en bas. **Accueil** (landing, 2026-12-07) prend aussi `lg:max-w-[1200px]` : hero en deux colonnes et grille de blocs ; en dessous de `lg`, une seule colonne comme les autres écrans.
- **Calculer en pleine largeur** (2026-12-08, remplace pour cet écran les largeurs maximales ci-dessus) : tout l'écran, marges de 20 px (mobile), 32 px (`md`), 48 px (`lg`), plafonné à 2000 px sur les écrans géants ; la barre du haut suit la même largeur. Mobile et tablette : **une colonne**. `lg` : **deux colonnes en 8 / 4** (saisie sur les deux tiers, résultat collant sur le tiers droit).
- **Hero de Calculer** (`calculer-hero`, pas sur l'exemple guidé) : bandeau court (288 px, 352 px à `lg`), de bord à bord, photo de la commerçante retournée sous un voile `hero` fort à gauche ; date, titre « Calculer un prix » (36 → 56 px) et une phrase en bas à gauche. À `lg`, la barre du haut est **transparente** dessus, comme sur l'Accueil ; le résultat collant se place **sous** la barre (96 px) et défile à l'intérieur s'il dépasse l'écran.
- **Barre de prix mobile** (`price-bar`) : sous `lg`, dès qu'un prix est calculable et tant que le résultat n'est pas à l'écran, une carte fixée au-dessus de la navigation montre le prix et un bouton « Voir le détail ».
- **Marge et marché** (`adjust-panel`) : une **carte `card`** (coins de 24 px) d'un réglage par rangée, séparées par un filet : intitulé à gauche (2/5), commandes à droite (3/5), empilés quand la carte est étroite. La marge se **tape** (champ court, % ou F) ou se choisit en pastilles ; l'interrupteur d'arrondi et de TVA est à côté de son intitulé ; taux et concurrent sont des champs courts.
- **Contrôle segmenté** (`segmented` : %/F, HT/TTC, par vente/par mois…) : même gabarit qu’un champ (48 px, coins de 20 px, bordure, fond `card`) ; à l’intérieur, 3 px de marge et des options de 40 px aux coins de 16 px (**rayons concentriques** ; cible tactile étendue à 48 px). Le choix actif est **terracotta**. Jamais une pilule grise à bloc noir.
- **Conteneur de landing** (`Container`) : `max-w-[1280px]`, marges latérales **20 px (mobile), 32 px (`md`), 64 px (`lg`)**, centré. **La barre du haut et le contenu partagent ce même conteneur** : le logo s'aligne sur le bord gauche du texte, le bouton d'action sur le bord droit. Sections de landing : 64 px (mobile) / 96 px (`lg`) de haut en haut et de bas en bas ; le **hero et la barre sont pleine largeur**, les fonds de section aussi.
- **Cibles tactiles ≥ 44 px** (NFR-06), y compris la croix des feuilles, les interrupteurs, les boutons des boîtes de confirmation et les lignes de menu. Le contenu laisse 128 px en bas pour la barre flottante. L'orientation n'est pas verrouillée.
- **Largeur à 360 px** (Galaxy A55) : la colonne de la page est `grid-cols-[minmax(0,1fr)]`, bornée à l'écran et non à son contenu ; les libellés de tuiles se coupent (`break-words hyphens-auto`). Aucun défilement horizontal de la page ([L-40](../17-lecons-apprises.md)).
- Échelle d'espacement : 4 · 8 · 16 · 20 · 24 · 32 · 48, **plus 64 et 96 réservés à la landing** (entre sections : 64 px sur mobile, 96 px à `lg`). Une seule échelle, pas de valeur isolée.
- **Respiration** : 48 px entre les sections d'un écran (en-tête, cartes, message) ; 32 px entre les champs d'un formulaire ; 32 px de marge intérieure dans une carte ; 16 px entre un libellé et son champ.
- Écrans de questions : **une question par écran**, bouton fixe en bas ([15](../15-ecrans.md)).

## Elevation & Depth

Presque plat : la hiérarchie vient des **teintes de surface** (blanc sur sable), pas des ombres. Seule exception : la **barre de navigation flottante** (ombre légère + liseré) pour qu'elle se détache. **Pas de flou d'arrière-plan en temps réel** (performance sur appareil modeste) : l'effet « verre dépoli » des inspirations s'obtient, si besoin, par un dégradé statique.

## Shapes

Formes douces et cohérentes : **cartes 24 px**, champs 12 px, **pilules** (rayon maximal) pour boutons, onglets et contrôles segmentés. Pas de coins vifs. Un seul rayon par famille d'élément ; ne pas en mélanger sur un même écran.

## Motion & Micro-interaction

Détail dans [16](../16-responsive-et-mouvement.md). Jetons : instantané 80 ms (appui, bascule), rapide 160 ms (petits éléments), base 240 ms (questions, mise à jour du prix), lent 360 ms (feuilles), emphase 500 ms (**première révélation du résultat, une seule fois**).

**Moteur : GSAP** (`gsap` + `@gsap/react`, hook `useGSAP`), pour **toutes** les animations de l'app ([ADR-0011](../adr/0011-bibliotheque-animation-gsap.md)). On ne réécrit pas de mouvement à la main : ni `@keyframes`, ni utilitaires maison. Seules exceptions : les ouvertures de la boîte de dialogue et de l'info-bulle, qui gardent les classes `tw-animate-css` livrées avec ces composants shadcn.

**Chorégraphie d'entrée : chaque élément s'anime séparément, dans un seul geste coordonné.** Source unique des temps : [`motion.ts`](../../src/clients/app/src/lib/motion.ts) ; composant [`Reveal`](../../src/clients/app/src/components/Reveal.tsx), qui pose l'entrée GSAP (fondu, montée ou zoom) puis **retire ses styles en ligne** : l'état final vit dans le DOM, l'animation ne fait que l'atteindre.

- **Temps forts** (*beats*) : étapes de la cascade, **40 ms d'écart, 6 au plus** (0 à 5). Écran Calculer : en-tête · titre · champ 1 · champ 2 · champ 3 · bas de page.
- **Dans un temps fort**, chaque élément a son **propre décalage de 20 ms** (3 au plus) : libellé puis champ ; date puis bouton de thème ; chaque onglet ; chaque carte de thème.
- **Retard maximal 240 ms** (5 × 40 + 2 × 20) : la cascade ne traîne jamais.
- Trois variantes : **montée** (fondu + 16 px, 300 ms) pour les éléments ; **fondu seul** pour les surfaces (carte, barre) afin de ne pas doubler le mouvement de leur contenu ; **emphase** (fondu + zoom léger, 500 ms) pour la carte résultat, dont chaque ligne entre ensuite à son tour.
- Changer d'onglet rejoue la cascade de l'écran affiché ; saisir un chiffre ne rejoue rien (le prix ne repart pas de zéro).
- Un nouvel élément prend **un rang existant**, il n'invente pas de délai : on ajoute un temps fort dans `motion.ts` (et on met à jour ce document).
- **Autres mouvements GSAP** (durées dans `motion.ts`) : arcs du demi-cercle dessinés l'un après l'autre (700 ms, décalés de 120 ms) puis glissant vers leur nouvelle longueur (500 ms) ; icône du thème qui pivote (300 ms) ; détail de « Pourquoi ce prix ? » qui se déploie en hauteur (300 ms) et chevron qui pivote (200 ms).
- **Scènes (onboarding)** : fini le même fondu partout. Chaque scène joue **sa propre chorégraphie** (une `timeline` GSAP, constantes `ONBOARD` dans `motion.ts`), rejouée à chaque carte. Étal : l'auvent descend (450 ms), les bouteilles surgissent l'une après l'autre (80 ms d'écart), l'**étiquette se balance** autour de son fil (ressort amorti, 1,4 s) pendant que le **prix se compte de 0 à 450** ; **toucher l'étiquette la balance de nouveau**. Questions : trois lignes montent, puis chaque coche se dessine à son tour. Cadenas : l'anse tombe et se verrouille, la barre sur le nuage se trace. Entre deux cartes, la scène glisse de 48 px dans le sens du parcours ; le titre entre **mot à mot** (40 ms d'écart, départ à 150 ms), le message ensuite ; les tirets de progression s'allongent et se raccourcissent. Rien ne boucle. L'état final (prix « 450 », coches, cadenas fermé) est **déjà dans le DOM** ; la scène le quitte pour jouer et y revient.
- **`prefers-reduced-motion`** : `motionAllowed()` (dans `motion.ts`) est faux si l'utilisateur demande de réduire les animations **ou** si le navigateur ne sait pas le dire ; alors **GSAP ne pose aucun tween et aucun style en ligne n'est ajouté** (MOV-01), et tous les états finaux sont déjà dans le DOM. Une animation ne bloque jamais la saisie (MOV-03) et tient ≥ 30 i/s à CPU ×4 (MOV-04, à mesurer).

## Voice & Content Strategy

- **Français simple, langage du commerçant**, pas du comptable : « ce que ça vous coûte à chaque vente », « vos charges du mois », « votre prix conseillé ». Les termes techniques viennent ensuite, expliqués.
- **Vouvoiement**, phrases courtes, verbes d'action, **aucun jargon non expliqué**.
- Montants : séparateur de milliers, **FCFA** sans décimale, unité écrite **FCFA** dans les champs et « F CFA » à côté du grand prix (ex. « 220 000 FCFA »). Pas de code ISO « XOF » à l'écran. Date en français (« mercredi 18 novembre »).
- Ton rassurant sur l'argent : on explique, on ne juge pas. Pas de ton alarmiste, pas d'humour sur les pertes.
- Une erreur dit **quoi faire**, pas ce qui a planté.
- Interface et textes en français ; identifiants du code en anglais.

## Components

Chaque composant vient de shadcn/ui (`src/clients/app/src/components/ui/`) et se règle par les jetons ci-dessus.

- **Bouton principal** (`button-primary`) : pilule terracotta, texte blanc. Une seule action principale par écran.
- **Carte** (`card`) : surface blanche, 24 px, sans bordure. **Carte résultat** (`card-result`) : **même surface blanche** que les autres cartes (contraste maximal, aucune teinte à justifier), prix en `display` **en encre** ; la couleur est réservée à la part de marge du graphique. Le texte secondaire utilise `text-muted-foreground`, jamais une opacité.
- **Étiquette de prix** (`price-tag`) : dans la carte résultat, le prix est posé sur une **étiquette** (fond `muted`, coins de 24 px, un œillet rond à gauche comme sur Accueil et Mes prix), avec l'intitulé au-dessus et le prix en **48 px** léger (60 px débordait sur 360 px). **Gestes** : elle se **balance une fois** autour de son œillet à l'arrivée du prix (1 s) et **rebondit** (350 ms) chaque fois que le prix change, par exemple quand on essaie une marge. Rien sous `prefers-reduced-motion`.
- **Message verrouillé** (`locked-hint`) : une étape pas encore disponible (Résultat, Votre marge et le marché) montre son message dans un encadré en tirets avec **un cadenas à droite** ; celui du résultat est annoncé comme un statut, pas celui de « Votre marge et le marché » (un seul message annoncé).
- **Demi-cercle de composition** (`composition-gauge`) : dans la carte résultat, sous les indicateurs. Un **demi-cercle** (anneau de 180°, trait de 18 px) découpé en arcs séparés d'un petit espace (coût direct · part des charges · frais · marge, les montants nuls omis), longueur de chaque arc = sa part du prix HT (RG-05 : la somme fait exactement le prix). Au centre, **la part de marge en grand** (48 px, poids léger) avec « de marge ». **Animation (GSAP)** : à l'apparition, les arcs se dessinent l'un après l'autre (700 ms chacun, décalés de 120 ms) ; quand la marge ou les frais changent, chaque arc glisse vers sa nouvelle longueur (500 ms) au lieu de sauter. Les attributs SVG portent l'état final ; sous `prefers-reduced-motion`, rien ne bouge. **Couleurs ciblées sur fond blanc** : coût direct en encre (`foreground`), charges en `muted-foreground`, frais en encre à 50 %, **marge en `positive`** (seule teinte de la barre : c'est ce que le commerçant garde). Chaque couleur fait ≥ 3 contre le fond. La couleur ne porte jamais seule le sens : une **légende** donne pour chaque part le nom, le pourcentage et le montant (centimes conservés, 4,5 F), et la barre a un `aria-label` qui les énonce.
- **« Pourquoi ce prix ? »** (`why-price`) : bloc **replié** par défaut sous la barre (`Collapsible` shadcn, chevron qui pivote, cible de 44 px). Ouvert : lignes chiffrées (coût direct, part des charges avec « 220 000 F ÷ 2 000 ventes », coût de revient, frais, marge réelle **en % du prix pour la marge visée**), la formule en clair, et l'effet de l'arrondi (« 432,43 F devient 450 F… la différence s'ajoute à votre marge »).
- **Champ de montant** (`field-input`) : clavier numérique, milliers séparés, chiffres tabulaires. **Unité « FCFA » dans le champ, alignée à droite** (jamais à côté). **Pas de sous-libellé visible** : un **exemple clair** en filigrane (« ex. 210 »). La consigne complète reste lue par les lecteurs d'écran (`aria-describedby`, masquée à l'écran).
- **Étapes de Calculer** : des titres de section, sans rail. Une étape pas encore disponible montre son message verrouillé.
- **Choix du type d'activité** (`activity-choice`) : section « Que vendez-vous ? », sans carte englobante : trois **choix en rangée** (une colonne sur mobile), cartes `card` de 80 px au moins : icône dans un carré `muted` de 44 px, nom en gras, **exemple visible** en dessous, rond de sélection en haut à droite. La choisie prend un **liseré terracotta de 2 px**, un fond terracotta à 5 %, l'icône et le rond pleins avec une coche (jamais la couleur seule), et fait un petit rebond (300 ms, pas au premier affichage). Sous les choix, une rangée de trois champs (une colonne sur mobile) : **Nom, Vendu par, Ventes par mois**.
- **Pastilles de choix** (`pill-choice`) : `ToggleGroup` shadcn en mode `single`, pilules de 44 px de haut, la choisie en terracotta. Servent à la **marge** (10 · 20 · 30 · 40 %) et aux **frais de paiement** (Espèces 0 % · Mobile Money 1 %) dans la section « Votre marge et le marché », sous le résultat, **à plat sur le fond** (filet fin au-dessus, pas de carte). La marge par défaut (25 %) n'a pas de pastille : elle s'affiche en toutes lettres au-dessus. Choisir une pastille recalcule le prix aussitôt.
- **Contrôle segmenté** (`segmented`) pour les choix de 2 à 3 libellés courts : **Prix conseillé / Mon prix**, **HT / TTC**. Gabarit de champ, option active en terracotta (voir « Contrôle segmenté » du Layout) ; `ToggleGroup` shadcn en mode `single`, cibles de 44 px. Il se place à droite du libellé et passe à la ligne si la place manque.
- **Lignes de détail** (`lines-table` : dépenses, matières premières, frais par vente, charges) : le coût direct, les frais par vente et les charges sont **toujours détaillés**, sans repli ni mode « total » (un ancien total devient une première ligne) : **un tableau** shadcn quadrillé, une ligne par poste, champs de 44 px, corbeille en bout de ligne. Sous 36 rem chaque ligne devient une fiche. Les actions sont sous le tableau, dans une bande `muted`. **Pas de sélection groupée.** Toute suppression (ligne, charge décochée avec un montant, bilan, projection remise à zéro) se fait d'un appui et propose **« Annuler » pendant 6 s**.
- **Formulaire « Vos chiffres »** : **rien n'est replié** : les tableaux des coûts, des frais par vente et des charges sont visibles dès l'ouverture, chaque section avec son aide « ? ». Une valeur bornée le dit sous le champ (« 70 % au maximum »). Les charges partagées sont un lien discret sous le champ.
- **Rappel de rémunération** (`remuneration-reminder`) : groupe non bloquant sous les charges, bordure primaire fine, deux actions (« L'ajouter », « Continuer »), une seule fois par calcul.
- **Verdict** (`verdict`) : bloc `muted` avec **icône et texte** (triangle : perte à chaque vente ; cercle d'alerte : charges non couvertes ; cercle coché en `positive` : bénéfice), titre en `font-semibold` et une phrase chiffrée. Il n'existe que pour **Mon prix** : le prix conseillé n'a jamais de verdict.
- **Réglages du prix** (carte « Votre marge et le marché ») : marge et frais en pastilles ; **arrondi** par interrupteur (`Switch` shadcn) et pastilles de pas (5 · 25 · 50 · 100 · 500 F) ; **TVA** par interrupteur puis HT / TTC ; **prix du concurrent** facultatif, avec une note d'information sous le prix (jamais un reproche).
- **Feuilles** (`Sheet` shadcn, côté bas, coins supérieurs de 24 px) : **Enregistrer** (nom prérempli, « Mettre à jour » ou « Enregistrer une copie » si le calcul vient d'un prix enregistré) et **Partager** (aperçu du texte, « Partager » natif si le téléphone le propose, « Copier » toujours).
- **Messages d'état** (`sonner`, en haut, texte de 16 px) : « Prix enregistré » avec le lien « Voir », « Résumé copié ». Annoncés aux lecteurs d'écran.
- **Cartes de liste** (derniers prix de l'Accueil) : surface blanche, 24 px, un titre léger (20 px), le prix en grand et une ligne d'informations en `muted-foreground`.
- **Comprendre** (`guide-path`) : la liste est **le chemin du prix**. Les six premiers articles (coût direct, charges fixes, coût de revient, marge, prix, seuil) sont reliés par un trait vertical (un segment par étape) et numérotés de 1 à 6 (ronds neutres encre sur fond, 32 px, **jamais en terracotta**) ; chaque carte blanche (24 px) porte le titre léger, le résumé et le temps de lecture avec un chevron. Sous un titre « À savoir », les deux articles de liste (à compter, cinq erreurs) sont des cartes à icône sans numéro. **Geste** : chaque segment du trait se trace de haut en bas (400 ms) pendant que les ronds apparaissent l'un après l'autre (120 ms d'écart) et que chaque carte glisse de 24 px vers sa place. **Article** : sous le titre, « Étape 4 sur 6 » (pour les six du chemin) et le temps de lecture ; premier paragraphe en plus gros ; l'exemple chiffré est une carte `muted` à icône d'étiquette ; en bas, une carte « Suivant : … » puis « Tous les articles ». Une **barre de lecture** fine en terracotta, collée en haut de l'écran, se remplit avec le défilement (absente sous `prefers-reduced-motion`). Temps de lecture = mots ÷ 200 par minute, 1 minute au moins.
- **Mes feuilles** (`sheet-card`, inspiré d'une page de blog éditorial) : colonne large (1200 px). Titre à gauche, « Nouvelle feuille » à droite. Dès deux feuilles chiffrées, un **bandeau du mois** (fond `foreground`) : le résultat en très grand, puis chiffre d'affaires, apport et charges. La feuille modifiée en dernier est **à la une** (toute la largeur) ; les autres en grille de 2 puis 3 colonnes. Une carte : pastille d'état (icône **et** mot : Rentable, À perte, À compléter), date, nom en grand titre léger, trois produits et leurs prix, puis le résultat du mois. **Jamais de « 0 F »** pour une feuille sans chiffres : elle dit quoi faire. Supprimer est dans le menu « ⋯ », avec « Annuler ».
- **Accueil = landing** (2026-12-07 ; `features/accueil/`, sections indépendantes dans `landing/`, pensées pour être reprises par le futur site public). Ordre : « Reprendre » (seulement si un calcul est commencé) ; **hero** ; **trois faits** ; « Mes derniers prix » (seulement s'il y en a) ; **Comment ça marche** ; **aperçu du résultat** ; **Ce que vous gardez en main** ; **Sur le terrain** ; **conseil du moment** ; **Questions fréquentes** ; **appel final**. Aucune redirection au premier lancement : la présentation en 3 écrans reste un lien (appel final, Réglages).
  - **Hero** : **pleine largeur et pleine hauteur d’écran** (88 `svh` mobile, 92 `svh` à `lg`), fond `hero`, **vidéo ou image en couverture** (`MediaSlot` variante `cover`), **retournée horizontalement** pour que le sujet soit à droite et le texte sur la partie calme à gauche (aucun texte dans la vidéo). Voile `hero` **fort à gauche seulement** (95 % → 55 % → transparent à `lg` ; de bas en haut sur mobile) plus un pied sombre : le texte reste lisible sans griser l’image. Texte en `on-hero`, **ancré en bas à gauche**, loin du visage : titre `display` léger **48 px mobile → 72 px `lg`** en deux lignes qui montent depuis un masque (« Vendez au bon prix. / Gardez votre marge. »), une phrase (20 px), **un bouton principal** (terracotta) et **un secondaire** (translucide `on-hero` à 15 %), tous deux des `CtaButton` (icône dans une pastille, cadre qui s'écarte au survol et au focus). « Reprendre » (carte blanche) au-dessus du titre quand un calcul est commencé. Le hero est suivi du **bloc sombre « Pensé pour le marché »** (plus de carte blanche qui chevauche). Sans média, **l’étal illustré** occupe la moitié droite sur fond `hero`. Vidéo : muette, en boucle, **sans lecture automatique sous `prefers-reduced-motion`** (image d’affiche + commandes).
  - **Bloc « Pensé pour le marché. Prêt même sans réseau. »** (`Showcase`, scène `hero`) : titre sur deux lignes puis **trois cartes à visuel sombre** (grille 1 / 1,4 / 1 à `lg`) : sans internet · sans compte · vos prix restent sur le téléphone, chacune avec un titre et une phrase dessous. Visuels dessinés en code : une **orbite** (cercle extérieur et deux cercles pointillés) qui tourne quelques secondes puis s'arrête, des pastilles posées sur l'orbite qui se contre-tournent pour rester droites ; entrée au défilement (une fois). Uniquement des faits vérifiables ; aucun chiffre d'audience.
  - **Étapes** : trois cartes `card`, chacune avec l'**aperçu dessiné de l'écran** de l'étape (activités, trois champs remplis, étiquette de prix 450 F), un numéro dans un rond terracotta, un titre léger, une phrase ; puis le lien « Voir l'exemple guidé » en bouton plein.
  - **Un prix, et pourquoi** : la vraie `ResultCard`, calculée par le moteur, sur **trois exemples qui défilent** (jus de bissap, pagnes, coiffure ; pastilles pour choisir, bouton pause, arrêt au survol et au focus, WCAG 2.2.2). Une **saisie simulée** les précède : un faux curseur va de champ en champ et « tape » les trois nombres (champs non saisissables, masqués aux lecteurs d'écran), puis la carte s'éclaire ; la boucle recommence avec l'exemple suivant. À gauche, **l'avatar 3D** ([ADR-0017](../adr/0017-avatar-3d-threejs.md)) : un robot qui tourne la tête vers le pointeur, hoche la tête pendant la saisie, saute et lève le pouce quand le prix s'affiche, salue au toucher ; chargé à la demande, absent sous « réduire les animations » ou sans WebGL.
  - **Ce que vous gardez en main** : grille de 6 colonnes en `lg` de blocs de **tailles et de teintes différentes** (marge en grand sur fond `hero`, Mobile Money en terracotta, carnet de prix en `card`, charges en `muted`, articles en `card`), chacun avec un **petit visuel dessiné** (part de la marge dans le prix, espèces 0 % / Mobile Money 1 %, étiquettes de prix, charges réparties, mots-clés) puis titre léger et phrase ; les blocs qui ouvrent un écran se soulèvent au survol (lien étiré).
  - **Des mots simples, pas du jargon** (`FieldSection`) : un `MediaSlot` (photo d'un étal de vêtements ; 4:3 sur mobile, **toute la hauteur de la colonne** en `lg`) et trois articles de Comprendre en cartes numérotées (01 à 03), qui glissent au survol, avec une flèche dans une pastille qui passe en terracotta.
  - **Appel final** (`FinalCta`, **fusionné avec l'invitation à installer l'app**) : bloc sombre teinté de terracotta (10 %) collé au pied de page, avec un **fond en parallaxe** (cercles pointillés et étiquettes de prix qui défilent à des vitesses différentes et flottent) ; à gauche « Prêt à fixer votre prix ? » et le `CtaButton` ; à droite la carte « Gardez Prix Malin sur votre téléphone » (absente si l'app est installée). Le pied de page de l'Accueil ne la répète pas.
  - **Le conseil du moment** : carte teintée `primary` à 10 % ; une ampoule dans un rond terracotta, le conseil en grand (24 → 36 px, léger), « En savoir plus » en bouton plein avec flèche ; en bas les segments (celui du conseil affiché **se remplit en 7 s**, plein quand le défilement est arrêté) et, à droite, pause, précédent, suivant (ronds de 44 px).
  - **Questions fréquentes** : deux colonnes en `lg` (2/5 – 3/5). À gauche le titre en grand (36 → 48 px, léger) et, **au pied de la colonne**, une phrase et le bouton plein « Lire les guides » ; à droite les cartes `card` (coins de 16 px, 80 px au moins, écart de 12 px), question en `font-medium` 18 px, **plus / moins dans un rond cerclé** de 32 px (rempli au survol). La première est ouverte à l'arrivée, **une seule ouverte à la fois**, la réponse se déploie en hauteur. Sur mobile : titre, questions, renvoi. `Collapsible` shadcn ; réponses courtes et factuelles. Derrière la colonne de gauche, un **fond quadrillé** (`GridBackdrop`) : carreaux de 48 px au trait `border`, fondus vers les bords, dont quelques-uns se teintent doucement en terracotta (8 % au plus) à tour de rôle (jeton `GRID_BACKDROP`). Décoratif ; immobile et sans carreau teinté sous `prefers-reduced-motion`.
  - Mouvement : le hero et « Reprendre » entrent par la chorégraphie (`Reveal`, temps forts 0 à 3). **Tout ce qui suit entre au défilement** (`useScrollReveal`, jeton `SCROLL_REVEAL`) : titre de section, puis cartes et blocs en fondu avec une montée de 40 px (600 ms), quand leur haut atteint 85 % de l'écran ; ceux qui arrivent ensemble se suivent à 100 ms. **Une seule fois** (rien ne se cache en remontant). Un élément à animer porte `data-scroll-reveal` ; on ne le pose pas sur un parent et son enfant à la fois. Rien sous `prefers-reduced-motion`. Le carrousel de conseils et l'étal gardent leurs gestes.
- **Onboarding** : plein écran sans barre de navigation, trois cartes. **Chaque carte ouvre sur une scène illustrée** (panneau `muted` aux coins de 24 px (rayon des cartes), dessinée en SVG avec les jetons, donc claire et sombre sans fichier image), puis le titre de 36 px, le message de 20 px, des tirets de progression **cliquables** (cibles de 44 px, `aria-current="step"`, « Aller à la carte N ») et une rangée de deux boutons compacts de 48 px : « Retour » en soft (`muted`) à gauche, « Suivant → » en terracotta à droite ; première carte : « Suivant » seul. « Passer » reste en haut à droite. Dernière carte : « Commencer » prend la place de « Suivant », seule issue (l'exemple guidé n'y est plus proposé). **Les scènes viennent du monde du produit, l'étal de marché** : (1) l'étal, un auvent rayé, trois bouteilles de bissap et une **étiquette de prix suspendue** « 450 F CFA » ; (2) trois questions posées en lignes que l'on coche une à une ; (3) un téléphone fermé par un cadenas, un nuage barré. Sans personnages ni photos ; seules les couleurs de marque (terracotta, sauge) et les neutres. Chaque scène a **son propre geste** (voir Motion, « Scènes »). L'illustration est un `role="img"` avec une description (« Un étal de bissap avec une étiquette à 450 F »). **Exemple guidé** : bandeau noir permanent « Exemple », quatre bulles passables dans une carte, calcul essayable dans des stockages séparés (rien ne va dans les données de l'utilisateur).
- **Visite guidée** (`guided-tour`, driver.js, [ADR-0015](../adr/0015-visite-guidee-driverjs.md)) : sur l'écran d'exemple, une carte « Visite guidée » (« Prenez une minute pour voir comment on arrive à 450 F ») propose « Commencer la visite » ; elle devient « Relancer la visite » + « Faire le mien » une fois la visite finie ou fermée. **La visite** met en évidence les vrais éléments : un fond sombre à 60 % découpé autour de l'élément (marge de 8 px, coins de 16 px), et une **bulle** posée contre lui : surface `card`, coins de 24 px, titre léger de 20 px, texte de 16 px, « 2 sur 6 » en `muted-foreground`, « Retour » en pastille soft et « Suivant » en terracotta (48 px), croix de 44 px. Dernière étape sans élément : bulle centrée, bouton « Faire le mien ». L'élément montré reste **touchable** (la marge s'essaie pendant la visite). La bulle suit les thèmes par les jetons ; le halo et le défilement sont **coupés sous `prefers-reduced-motion`**.
- **Bouton d'aide « ? »** (`help-button`) : rond de 44 px, icône seule (`aria-label` « Aide : … »), à côté du libellé qu'il explique ; ouvre une feuille basse avec une définition de 3 à 5 lignes et « En savoir plus » vers l'article.
- **Réglages** (`settings-row`) : chaque section garde son titre léger et pose **une carte blanche de lignes** séparées par un filet. Une ligne = **icône dans un rond `muted` à gauche**, libellé (500) avec une précision en `muted-foreground` si utile, **chevron à droite** quand elle ouvre un écran ; 64 px de haut au moins, toute la ligne se touche. Sections : Thème (trois cartes à icône, la choisie fait un petit rebond), Mon activité, Présentation et aides, Sauvegarde (« Exporter mes prix », avec le nombre de prix ; « Importer un fichier »), Confidentialité (carte à cadenas, une phrase), À propos, Vos données. **À propos est replié** : la barre « Voir les versions » (chevron, `aria-expanded`, déploiement en hauteur) montre les deux versions. **Vos données** est tout en bas : une phrase qui dit ce qui disparaît, puis le bouton d'effacement en bordure `destructive`, avec la boîte de dialogue à confirmation renforcée (taper « EFFACER »). **Geste** : les sections arrivent l'une après l'autre (montée de 20 px, 70 ms d'écart) ; choisir un thème fait rebondir sa carte (350 ms).
- **Pied de page** (`site-footer`, 2026-12-07) : sur toutes les pages sauf **Calculer** et **l'exemple guidé** (écrans de tâche : le résultat collant et la barre de prix l'ignorent). Fond `hero`, texte `on-hero`, dans le conteneur de 1280 px. **Bloc « Gardez Prix Malin sur votre téléphone »** en tête : carte `on-hero` à 8 %, une phrase (« Installée, elle marche sans internet, comme une application »), et **« Installer l'application »** (pilule claire) quand le navigateur sait la proposer ; sinon la consigne « Dans le menu du navigateur, choisissez « Ajouter à l'écran d'accueil » ». **Absent quand l'app est déjà installée.** Dessous, **quatre colonnes** : le logo et une phrase (« Le bon prix, calculé sur votre téléphone ») ; **Outils** (Nouveau calcul, Mes prix enregistrés, Charges partagées) ; **Ressources** (Guides pour comprendre, puis « Fixer sa marge », « Calculer son seuil », « Choisir son prix ») ; **Liens utiles** (**Préférences**, Exemple guidé, Présentation en 3 écrans). Pied : « © 2026 Prix Malin » et « Vos prix restent sur votre téléphone ». Aucun réseau social, aucune infolettre : le produit n'en a pas. Les libellés **ne reprennent pas ceux de la navigation** (deux liens de même nom dans une page, L-36). Mobile : une colonne, 64 px au-dessus de la pilule de navigation.
- **Bandeaux d'intégrité** (`alert`) : carte `muted` avec une phrase claire et « Compris » quand du stockage abîmé a été écarté.
- **Barre de produits** (`product-bar`, Calculer) : un produit par carte `card` (nom, prix conseillé ou « à compléter »), celui affiché encré ; croix pour retirer (avec « Annuler »), « Ajouter un produit » en pointillés. Défile horizontalement. Remplace avec les titres de section l'ancien rail des étapes.
- **Mon activité** (`share-list`) : mêmes pastilles et lignes que les charges de Calculer, et une phrase d'accueil qui dit le principe (« une seule fois ») et le geste dans Calculer (« Utiliser mes charges partagées »). Sous les charges, « Répartition » est une **liste de produits** : le nom et la part en francs à droite (chiffres tabulaires), **une barre fine** (8 px, piste `border`, remplissage encre, jamais de couleur) dont la longueur est la part des charges, et « 1 000 ventes par mois · 25 % des charges » en `muted-foreground`. Au prorata de ses ventes mensuelles (règle par défaut, Q-27). Sous chaque produit, un champ « % » (entier, 44 px, filigrane = part actuelle) fixe sa part à la main ; la ligne ajoute « · réglé à la main » et un bouton discret « Revenir au calcul automatique ». Sans produit enregistré mais avec des charges, une carte dit que le premier produit portera toutes les charges. **Geste** : les barres se remplissent l'une après l'autre (500 ms, 120 ms d'écart) puis **glissent vers leur nouvelle longueur** quand charges ou ventes changent ; rien sous `prefers-reduced-motion`. Dans Calculer, la bascule devient un lien discret sous le champ des charges (« Utiliser mes charges partagées » / « Saisir mes propres charges ») ; en mode partagé, le champ est remplacé par « Votre part des charges partagées » et un lien pour les modifier. **Invitation** (carte blanche) dès le deuxième produit enregistré, écartable (« Plus tard »).
- **Aide à usage unique** (`tip`, rôle `note`) : bandeau `muted` avec une ampoule, une phrase et **une croix à droite** (bouton rond de 44 px, nom accessible « Compris ») ; une fois fermée, elle ne revient plus (réinitialisable dans Réglages). Une seule aide à usage unique, au premier résultat (« essayez une autre marge »). Les conseils du coût direct et des charges ne sont plus des bannières : ils sont derrière l'**icône d'aide « ? »**, à droite du libellé.
- **Écran de secours** : titre de 36 px, une phrase qui rassure (« Vos données sont intactes »), « Revenir à l'accueil » ; jamais de trace technique.
- **Lancement et mises à jour** : écran de lancement = le logo seul (étiquette de prix blanche sur terracotta, 96 px) sur le fond de la page, intégré au HTML, retiré au premier rendu. **Lien d'évitement** « Aller au contenu » : bouton invisible, qui apparaît en haut à gauche (encre sur fond, pilule) quand il prend le focus. **Mise à jour** : message d'état « Nouvelle version disponible » avec « Mettre à jour », retiré dès qu'un champ prend le focus ; jamais imposée.
- **Navigation principale** : **deux composants, un seul dans le DOM** (choisi par `min-width: 1024px`). **Mobile et tablette** : pilule flottante en bas, trois liens (Accueil · Calculer · Mes prix) et « Plus » (menu : **Mon activité**, **Guides**, **Préférences**) ; **chaque entrée montre son nom sous l'icône**, l'active en terracotta. À chaque changement de page : retour en haut, titre d'onglet à jour, focus sur le contenu. **À partir de `lg`** : **barre de site** de 80 px dans le conteneur de 1280 px, blanche (transparente sur le hero tant qu’on n’a pas défilé de 24 px **et qu’aucun menu n’est ouvert** ; texte `on-hero`). Un déclencheur survolé ou ouvert prend un fond de même famille que son texte (`on-hero` à 15 % sur le hero, `muted` ailleurs), jamais une pastille claire sous un texte clair. De gauche à droite : **logo** (lien vers l'accueil) · **Services ▾** (seul méga menu) · **Guides** (lien) · **Comparer** + pastille « Bientôt » · *(espace)* · **Mon espace ▾** (petit menu déroulant) · bouton de thème · bouton d'action **Calculer un prix** (pilule terracotta, 44 px). Menus = `NavigationMenu` shadcn (Radix) : **ils s'ouvrent au survol, au focus clavier et au clic**, Échap les ferme, `aria-expanded` sur le déclencheur, texte ≥ 16 px, cibles ≥ 44 px. **Menu Services** (méga menu **pleine largeur** sous la barre, `card`, filet bas, contenu dans le conteneur de 1280 px) : trois **cartes à image** 4:3 (Prix conseillé, Mes prix, Mon activité ; titre + une phrase), l’image est un **emplacement** à remplir (`MENU_MEDIA` dans `megaMenus.ts`, repli : icône sur `muted`) ; à droite, colonne **Bientôt** (Alertes de marge, Catalogue de produits : **non cliquables**, grisés, pastille, `aria-disabled`). Jamais de lien mort. **Guides** : simple lien vers la liste des articles. **Comparer** (futur store où l'on situe son prix parmi ceux des autres) : un lien vers une **page d'attente** qui explique le principe et les garanties (volontaire, seul le prix de vente, jamais les coûts). **Mon espace** : petit menu déroulant (pas un méga menu) : Préférences et, **Bientôt**, « Compte et synchronisation ». Un déclencheur est souligné quand la page courante est dans son menu (jamais la couleur seule). Libellé « Guides » = l'ancien « Comprendre ».
- **Bouton de thème** (`theme-button`) : **seulement dans la barre de site** (`lg`). Un clic bascule clair ↔ sombre. Sur mobile et tablette, le thème suit le système et se force dans Préférences.
- **Cartes de thème** (`theme-card-selected`) : dans Préférences, trois cartes à icône (Système, Clair, Sombre) ; la choisie passe en terracotta.
- **Contrôle segmenté** (`segmented`, `segmented-item-on`) : choix exclusif **de 2 à 3 libellés courts** (HT/TTC, conseillé/mon prix). Pas pour le thème.
- **À venir** (voir [15](../15-ecrans.md)) : indicateur d'étape « 2 sur 3 », pastilles de choix (marge, frais), jauge de plage, règle graduée, barre d'action sombre, feuille basse.

## Do's and Don'ts

**À faire**
- Tout élément cliquable porte `cursor: pointer` (règle globale dans `styles.css` : Tailwind v4 ne la met plus sur les boutons, et shadcn compte dessus) ; un bouton désactivé porte `not-allowed`.
- Changer **d'abord** ce fichier, puis `styles.css`, puis lancer `designmd lint`.
- Utiliser les jetons (`bg-primary`, `bg-secondary`, `text-muted-foreground`), jamais une valeur de couleur en dur.
- Vérifier le rendu **clair et sombre** et le contraste de toute nouvelle paire.
- Une icône **et** un texte pour tout verdict.
- Employer le composant shadcn existant avant d'en écrire un.
- Mesurer le poids après chaque ajout (cible 500 Ko compressés au total).

**À ne pas faire**
- Pas de **troisième couleur de marque** (le citron et la lavande des captures sont abandonnés).
- Pas de terracotta en grande surface ni pour un état normal.
- Pas de poids léger sous 40 px, pas de texte sous 16 px.
- Pas de flou d'arrière-plan en temps réel, pas d'animation en boucle : un décor bouge 5 s au plus puis s'arrête (WCAG 2.2.2). La vidéo du hero a un bouton pause.
- Pas de photo ni de prénom d'utilisateur ; pas de reprise du texte des inspirations.
- Pas de CSS écrit à la main pour un composant qui existe dans shadcn/ui.
- Pas de valeur isolée hors des échelles (espacement, rayons, durées).

## Journal

| Date | Changement | Raison |
|---|---|---|
| 2026-12-08 | Feuille « Partager » : fiche prix (toujours claire) exportable en image ou PDF, coûts et marge masqués par défaut | EXG-46 ; une fiche peut arriver chez un client |
| 2026-12-08 | Raccourcis clavier (Alt) et leur aide en feuille basse, aussi depuis Préférences | EXG-66 |
| 2026-12-08 | « Argent en caisse » sous l'analyse (niveau 3) et rappel mensuel en carte sur Accueil et Mes feuilles, désactivable | RG-24 et rappel mensuel |
| 2026-12-08 | Analyse de la feuille limitée à la colonne de saisie (chiffres clés sur deux colonnes, graphiques empilés) ; le prix reste visible à droite | Demandé par le propriétaire |
| 2026-12-08 | Analyse de la feuille : quatre chiffres clés (bénéfice ou perte en grand, chiffre d'affaires, marge nette, seuil) puis des barres horizontales « Où part l'argent » et « Ce que chaque produit rapporte » (shadcn `chart`, ADR-0020) ; valeurs écrites au bout des barres, sans animation | La liste de chiffres ne disait rien d'un coup d'œil |
| 2026-12-08 | Barre de produits : « Ajouter un produit » reste calé au bord droit, même avec peu de produits | La place du bouton ne doit pas changer avec le nombre d'onglets |
| 2026-12-08 | Barre de produits : défilement avec le `ScrollArea` de shadcn ; la barre n'apparaît qu'au survol et s'efface 600 ms après le départ du curseur | La barre native, toujours visible, alourdissait la bande des produits |
| 2026-12-08 | Barre de produits : « Ajouter un produit » reste fixe à droite des onglets, seuls les onglets défilent ; l'onglet ouvert est ramené à l'écran ; sur mobile, le bouton se réduit au « + » | Avec beaucoup de produits, le bouton d'ajout défilait hors de vue |
| 2026-12-08 | Calculer : **le titre du bandeau est le nom de la feuille**, éditable sur place (aussi dans l'onglet), sans mention d'enregistrement. Barre de produits en onglets numérotés dans une carte ; « Ajouter un produit » ajoute toujours et place le curseur sur le nom. | Demandé par le propriétaire. |
| 2026-12-08 | **Titre de la feuille éditable sur la page** (comme un document) : grand texte sans cadre, filet au survol et au focus, crayon tant qu'on n'écrit pas, « Enregistré automatiquement » dessous. | Demandé par le propriétaire : un éditeur en direct, pas un champ de formulaire. |
| 2026-12-08 | **Les champs parlent le métier choisi** (nom, « Vendu par » / « Facturé par », volume, titre et exemples des coûts) ; les trois cartes de type ont la même hauteur. | Demandé par le propriétaire. |
| 2026-12-08 | « Vos chiffres » : **une carte blanche par section** (coûts directs, matières premières, frais par vente, charges), 16 px entre elles. | Demandé par le propriétaire : la carte unique était trop longue à lire. |
| 2026-12-08 | **Ajouts sous les tableaux** : plus de bandeau gris ; dépenses et charges ont un bouton à menu et, à côté, « Autre … » toujours visible (`AddMenu`), frais et matières un bouton simple, tous au même style. | Demandé par le propriétaire. |
| 2026-12-08 | **Charges** : les pastilles laissent la place à un bouton « Ajouter une charge » qui ouvre un menu (charges non encore ajoutées, puis « Autre charge ») ; chaque ligne a sa corbeille, avec « Annuler ». | Demandé par le propriétaire : plus minimaliste. |
| 2026-12-08 | **Actions de la barre du haut** en un groupe : thème (rond bordé), « Mon espace » (pastille bordée avec rond d'avatar, sans filet), « Calculer un prix » (plein, flèche). Toutes à 44 px. | Demandé par le propriétaire : trois styles différents côte à côte. |
| 2026-12-08 | « Mes feuilles » refaite : bandeau du mois, feuille à la une, grille de cartes avec état ; plus de zéros pour une feuille vide. | Demandé par le propriétaire (inspiration blogs Google). |
| 2026-12-08 | **Feuilles de travail** (ADR-0019) : nom de la feuille au-dessus des produits, analyse de la feuille sous la saisie, « Mes feuilles » (total puis une carte par feuille), plus de bouton « Enregistrer » ni d'écran « Mon activité ». | Demandé par le propriétaire. |
| 2026-12-08 | Chaque tableau de saisie (dépenses, matières, frais, charges) montre toujours une ligne, vide au besoin, non enregistrée tant qu'on n'y tape rien. Matières premières dépliées. | Demandé par le propriétaire. |
| 2026-12-08 | « Transport » n'est plus proposé trois fois : retiré des dépenses par unité, « Livraison au client » dans les frais par vente, « Mes déplacements » dans les charges du mois. | Signalé par le propriétaire : risque de compter deux fois. |
| 2026-12-08 | « Vos chiffres » : plus aucun élément replié (coûts, frais par vente, charges). | Demandé par le propriétaire, capture à l'appui. |
| 2026-12-08 | **Corrections de l'audit d'interface** : texte et cibles agrandis, contour `input`, saisie en total d'abord, barre de prix mobile, « Annuler » sur toute suppression, libellés dans la navigation mobile, bouton de thème retiré des en-têtes mobiles, animations finies. | Audit Apple HIG demandé puis validé par le propriétaire. Revient sur « toujours détaillé » (ADR-0018) et sur L-26 pour le mobile. |
| 2026-12-07 | **Menus de la barre de site** : Services, Guides (ex-Comprendre), Comparer (futur store de prix, page d'attente), Mon espace (Préférences, futur compte) ; panneaux ouverts au survol, au focus et au clic ; éléments « Bientôt » non cliquables ; « Réglages » devient **Préférences** partout. | Demandé par le propriétaire : « Mes prix / Mon activité / Comprendre » ne lui plaisaient pas ; il veut des services en méga-menu, des éléments même si la fonction n'existe pas encore, et la vision d'un espace où l'on juge son prix parmi d'autres (nom choisi : Comparer). |
| 2026-12-07 | **Neutres en gris doux** (`background` `#F4F4F5`, `muted` `#EAEAEC`, filet `#DCDCE0`, atténué `#5B5958`) à la place du sable ; barre du haut **blanche** après le hero ; **Réglages quitte la barre** et devient « Préférences » dans les liens utiles du **nouveau pied de page** (carte d'installation, quatre colonnes). | Retour du propriétaire (captures à l'appui) : le beige du fond est trop présent, Réglages n'a pas sa place dans l'en-tête, et un vrai site a un pied de page (références : Shopify, Gravura). Remplace en partie L-20 (sable). |
| 2026-12-07 | **Barre de site à `lg`** (logo, liens directs, thème, bouton « Calculer un prix », transparente sur le hero) à la place de la barre centrée + « Plus » ; menu mobile inchangé ; **conteneur 1280 px partagé** par la barre et les sections ; **hero pleine largeur** avec vidéo ou image en couverture, voile statique et carte de faits qui chevauche ; jetons `hero` et `on-hero`. | Retour du propriétaire (capture à l'appui) : « le menu doit changer totalement », hero sans impact, marges qui ne ressemblent pas à celles d'un vrai site (le logo et le texte n'étaient pas alignés). |
| 2026-12-07 | **Hero : vidéo en fond conservée, retournée** (sujet à droite), voile fort à gauche seulement, texte en bas à gauche ; **déclencheurs de menu** sans pastille claire au survol, barre blanche quand un menu est ouvert. | Retours du propriétaire : texte du menu invisible au survol (blanc sur pastille claire) ; titre posé sur le visage et image grisée par le voile ; il tient à la vidéo en fond. |
| 2026-12-07 | **Accueil devenu landing** : hero à emplacement média (image/vidéo, repli étal), trois faits, étapes à étiquette, aperçu de la vraie carte résultat, blocs de tailles variées, « Sur le terrain », FAQ, appel final ; largeur `lg:max-w-[1200px]` ; crans d'espacement 64 et 96 pour les sections de landing ; plus de redirection vers l'onboarding au premier lancement. | Demandé par le propriétaire : refonte commençant par l'accueil, page qui sert aussi de landing, inspirée de la page d'accueil Shopify (structure : hero fort, preuves, étapes, gros blocs arrondis, appel final). Images à fournir plus tard. |
| 2026-12-04 | Libellé d'une ligne de coût/charge (`TextField` en pilule, sans bordure) : troncature propre (`truncate`, points de suspension) au lieu de couper le dernier caractère à vif quand le texte dépasse la largeur disponible. | Signalé par le propriétaire (capture à l'appui) sur « Vos chiffres » en détail, largeur 320–390 px : « Matières premières » et « Autres charges » étaient coupés en plein caractère, illisible ; largeur minimale 320 px imposée par [doc 16](../16-responsive-et-mouvement.md). |
| 2026-12-04 | Navigation principale, barre du haut (`lg`) : les trois liens directs (Accueil, Calculer, Mes prix) sont **vraiment centrés** (grille `1fr auto 1fr` au lieu d'un calage à droite) ; Comprendre et Réglages rejoignent un bouton **« Plus »** (menu `DropdownMenu`, icône ⋮) qui s'échappe de la pilule pour se placer à côté du bouton de thème. Le bouton « Plus » porte la pastille active et `aria-current` quand l'une de ses deux pages est affichée. Mobile et tablette : même pilule, maintenant à quatre icônes (3 liens + « Plus »). | Signalé par le propriétaire (capture à l'appui) : les liens collés à droite laissaient un grand vide entre le mot-symbole et « Accueil » ; demande explicite d'un menu « … » vertical à côté du bouton de thème. |
| 2026-12-04 | Bouton de thème déplacé **dans la barre du haut** à partir de `lg` : son enveloppe (toujours le même bouton, pas un second) passe en `fixed` dans l'angle de la barre ; chrome aplati (plus de fond carte ni d'ombre) pour s'accorder aux liens ; la barre réserve l'espace (`pr-24`). Mobile et tablette inchangés (bouton rond, en-tête, position actuelle). | Le bouton flottait, détaché de la nouvelle barre, juste en dessous ; demandé par le propriétaire (capture à l'appui), qui souhaitait un traitement moderne dans la barre. |
| 2026-12-04 | Navigation principale en **barre fixe en haut** à partir de `lg` (mot-symbole « Prix Malin » + cinq liens icône et libellé toujours visibles), au lieu de la pilule flottante du bas conservée telle quelle sous `lg` ; un seul `BottomNav`, deux présentations par CSS responsive (pas de duplication de liens, pour ne pas casser les tests qui cherchent un lien par son nom). `Layout` ajuste le padding de la colonne en conséquence (`lg:pt-24`, `lg:pb-16`). | La pilule flottante au milieu d'un grand écran flottait sans ancrage visuel, signalé par le propriétaire (capture à l'appui) ; rejoint ce que [doc 16](../16-responsive-et-mouvement.md) recommandait déjà pour « Étendue » (barre latérale/haute plutôt que la barre du bas). |
| 2026-12-04 | Calculer : largeur maximale à `lg` reprise de 1024 px (`max-w-5xl`) à 1200 px (`max-w-[1200px]`), avec la formule de position du rail ajustée en conséquence. | Sur un écran large (≈ 1920 px), 1024 px laissait de trop grandes marges de part et d'autre (signalé par le propriétaire, capture à l'appui) ; 1200 px est la largeur maximale de contenu déjà recommandée par [doc 16](../16-responsive-et-mouvement.md) « Règles de grille », au-delà de laquelle le contenu reste centré. |
| 2026-12-04 | Lignes de coût direct allégées : libellé sans cadre (filet au focus seulement), quantité/prix en jetons plats sans bordure (« 2 × 1 500 F »), légende de colonnes retirée ; charges au même traitement de champ. `className` ajouté à `TextField`/`DecimalField`/`AmountField` pour permettre ces variantes sans toucher au style par défaut utilisé ailleurs. | Le propriétaire n'aimait pas l'affichage façon tableau à pilules (« j'aime pas cette affichage », capture à l'appui) : trop de cadres empilés pour une ligne répétée. Un essai « tout sur une ligne » (quantité, prix, total) débordait dès un prix à 4 chiffres sur mobile (375 px) — revenu à quantité/prix puis total sur une ligne séparée, déjà validé au tour précédent. |
| 2026-12-04 | Tablette/PC : colonne de contenu partagée élargie par paliers (`md:max-w-2xl`, `lg:max-w-3xl`) ; Calculer passe en deux zones à `lg` (`lg:max-w-5xl`) — saisies à gauche, résultat `sticky` à droite (RSP-02) ; Mes prix en grille de cartes à partir de `md`. Navigation basse et listes de Comprendre/Réglages/Mon activité inchangées pour cette passe. | Demandé par le propriétaire : « on a fait le mobile first, on doit faire pour tablette et pc », sur toute l'app, avec deux colonnes pour Calculer comme dans le prototype HTML (`docs/Prix Malin.html`). Le rail/barre latérale et le maître-détail de [16](../16-responsive-et-mouvement.md) restent la cible, reportés pour livrer vite. |
| 2026-12-04 | Lignes de coût direct en liste bordée façon tableau (légende de colonnes, total par ligne en pied de chaque ligne ; lignes de charges restylées pareil) ; titres des champs « Coûts directs par unité », « Charges fixes du mois » ; étape « Votre marge et le marché » (ex-« Ajuster »). | Se rapprocher du prototype HTML (`docs/Prix Malin.html`) ; demandé par le propriétaire pour accélérer la livraison. La colonne de contenu (`max-w-xl`) est trop étroite pour une vraie rangée à colonnes, y compris sur grand écran ; une tentative de 3e colonne fixe à côté de quantité/prix chevauchait le champ prix à 375 px (testé dans le navigateur). |
| 2026-11-19 | Calculer : titre « Calculer un prix » (plus de salutation), conseil à croix, prix sur une étiquette qui se balance et rebondit (48 px), messages verrouillés à cadenas, rebond de la tuile d'activité. | Écran à finir dans la même direction que les autres ; demandé par le propriétaire. |
| 2026-11-19 | Exemple guidé : vraie visite (halo autour des vrais éléments, bulle ancrée, progression, essai de la marge), carte « Visite guidée », entrées dans Réglages et sur l'Accueil ; ADR-0015 (driver.js 1.3.6 épinglée). | Les bulles de texte ne montraient rien du doigt ; demandé par le propriétaire. |
| 2026-11-19 | Mon activité : répartition en liste de produits à barres fines qui glissent (au lieu d'un tableau), phrase d'aide corrigée (lien « Utiliser mes charges partagées »), carte pour le premier produit. | Écran plat et aide devenue fausse après le retrait de la bascule segmentée ; demandé par le propriétaire. |
| 2026-11-19 | Réglages : sections en cartes de lignes à icône et chevron, À propos replié, Vos données en pied avec avertissement, rebond du thème choisi. | Écran plat de titres et de boutons ; demandé par le propriétaire. |
| 2026-11-19 | Comprendre : liste en « chemin du prix » (six étapes numérotées reliées par un trait qui se trace) et « À savoir » ; article avec étape, temps de lecture, exemple en carte, article suivant et barre de lecture. | Écran plat de cartes identiques ; demandé par le propriétaire. |
| 2026-11-19 | Mes prix : cartes à étiquette de prix (œillet), menu en tête de carte, étal vide réutilisé, étiquettes qui s'accrochent à l'arrivée. | Écran de cartes blanches identiques, plat ; demandé par le propriétaire. |
| 2026-11-19 | Formulaire « Vos chiffres » simplifié : bascules segmentées (Total/Détail, charges propres/partagées) retirées au profit de barres qui se déplient (chevron, `aria-expanded`, déploiement en hauteur) et de liens discrets ; bannières de conseil remplacées par l'icône « ? » à droite du libellé. | Formulaire jugé surchargé et peu simple ; on ne sentait pas que les éléments se plient ; demandé par le propriétaire. |
| 2026-11-19 | Responsive 360 px : colonne de page bornée (`minmax(0,1fr)`), tuiles d'activité à libellé sécable et marge réduite (px-1). | Contenu coupé à droite sur Galaxy A55 ; signalé par le propriétaire. |
| 2026-11-19 | Accueil : étal avec l'étiquette du dernier prix (auvent, balancier, prix compté), boutons compacts, « Reprendre » à trois segments, derniers prix en carrousel. | Écran plat, sans vie ; demandé par le propriétaire (même direction que l'onboarding). |
| 2026-11-19 | Onboarding : tirets cliquables, gros bouton plein largeur remplacé par « Retour » (soft, gauche) et « Suivant » (droite) compacts ; dernière carte avec le seul bouton « Commencer ». | Tirets inertes ; boutons trop imposants ; demandé par le propriétaire. |
| 2026-11-19 | Onboarding illustré : scène SVG par carte (étal, questions, cadenas), chorégraphie propre à chaque scène, titre mot à mot, tirets qui s'allongent, étiquette qui réagit au toucher. | Écrans « plats » et animation uniforme jugées sans vie ; inspirations d'onboarding à scènes fournies par le propriétaire. Pas de Three.js : budget 500 Ko et appareils modestes. |
| 2026-11-18 | Animations d'entrée : chorégraphie par temps forts, chaque élément animé séparément ; thème : un clic bascule clair ↔ sombre (plus de menu). | Demandé par le propriétaire : chaque élément indépendant, l'ensemble cohérent ; pas de select. |
| 2026-11-18 | Espacement : ajout des crans 32 et 48 px ; sections et champs à 48 px, marge de carte à 32 px, libellé-champ à 16 px. | Formulaire trop serré, première aération jugée invisible ; demandé par le propriétaire. |
| 2026-11-18 | Stepper vertical fixe (rail collé en haut, 4 étapes, déblocage animé, appui = défilement) ; titres de section « Que vendez-vous ? », « Vos chiffres », « Résultat », « Ajuster ». | Faciliter la navigation ; première version (ronds collés aux sections) refusée : le rail doit rester fixe. |
| 2026-11-19 | Écran de lancement, icônes (étiquette de prix), lien d'évitement, message de mise à jour hors ligne. | Hors ligne et accessibilité de la fin du lot 1 (docs/18). |
| 2026-11-19 | Mon activité (charges partagées, répartition au prorata des ventes), aides contextuelles à usage unique, écran de secours. | Intégration de E10, des accompagnements de docs/14 et de l'état d'erreur de E14. |
| 2026-11-19 | Écrans Accueil, Mes prix, Comprendre (contenu embarqué et validé), aide « ? », Onboarding avec exemple guidé, Réglages complets (sauvegarde, effacement renforcé, aides), bandeaux d'intégrité. Navigation à cinq entrées (Accueil · Calculer · Mes prix · Comprendre · Réglages). | Intégration des écrans E01, E09, E11 à E14 et de docs/14 ; autonomie demandée par le propriétaire. |
| 2026-11-19 | Écran Calculer complet : nom et unité (Q1), Total / Détail du coût et des charges avec pastilles et rappel de rémunération (Q2, Q3), bascule Prix conseillé / Mon prix avec verdict, réglages d'arrondi, de TVA et de concurrent, feuilles Enregistrer et Partager, messages d'état. | Intégration des écrans E02 à E08 (docs/15) ; autonomie demandée par le propriétaire. |
| 2026-11-18 | Toutes les animations passent à GSAP (ADR-0011) : `Reveal`, rond et trait du stepper, arcs du demi-cercle, bascule du thème, détail « Pourquoi ce prix ? ». Suppression des `@keyframes` et des classes de mouvement maison. | Règle « dépendances éprouvées plutôt que code maison » (L-33) ; GSAP choisi par le propriétaire. |
| 2026-11-18 | Carte résultat sur fond blanc (abandon du fond `muted`), prix en encre ; la barre de composition devient un demi-cercle animé (arcs dessinés en cascade, glissement quand marge ou frais changent) avec la part de marge au centre ; `positive` réservé à la marge. | Fond beige et couleur du prix refusés ; demi-cercle demandé par le propriétaire. |
| 2026-11-18 | Carte résultat sur fond neutre `muted` (au lieu de la sauge), prix et marge en `positive` (sauge éclaircie en sombre) ; segments de la barre à ≥ 3 de contraste ; `cursor: pointer` global sur les éléments cliquables. | Contraste insuffisant de la barre sur la sauge (segments à 1,7 et 2,5) ; cursor shadcn/Tailwind v4 ; demandé par le propriétaire. |
| 2026-11-18 | Résultat : barre de composition du prix et bloc repliable « Pourquoi ce prix ? » (temps fort 5 de la révélation du résultat, rangs 0 et 1). | Intégration de l'écran E06, éléments 4 et 5 (docs/15). |
| 2026-11-18 | Stepper : rail fixe centré à mi-hauteur, ronds réduits sauf l'étape en cours, info-bulle de résumé au survol et au focus (composant `tooltip` shadcn, texte porté à 16 px). | Demandé par le propriétaire ; résumés rédigés sans « fait / à faire ». |
| 2026-11-18 | Stepper : teintes neutres (gris, blanc, noir), primary réservé à l'étape en cours (une seule à la fois) ; nouvel état « disponible ». | Demandé par le propriétaire : le terracotta et la sauge partout sur le rail étaient trop présents. |
| 2026-11-18 | Fin de l'empilement de cartes identiques : type d'activité en tuiles à icône sans carte, « Ajuster » à plat avec un filet ; seules les cartes blanche (champs) et sauge (résultat) restent. | Écran répétitif, « manque de créativité » ; demandé par le propriétaire. |
| 2026-11-18 | Espacement : champs d'un formulaire ramenés de 48 à 32 px (sections inchangées à 48 px). | Champs jugés trop séparés ; demandé par le propriétaire. |
| 2026-11-18 | Carte « Que vendez-vous ? » (type d'activité, EXG-01) et confirmation au changement de type (EXG-03). | Intégration de l'écran Q1 (docs/15 E02), version sans nom ni unité. |
| 2026-11-18 | Carte « Ajuster » (marge, frais de paiement) sous le résultat ; pastilles de choix ; carte résultat à 32 px de marge comme les autres. | Intégration de l'écran Résultat (docs/15 E06, niveau 2). |
| 2026-11-18 | Champs : exemple en filigrane à la place du sous-libellé ; unité FCFA dans le champ à droite. | Écran plus léger ; demandé par le propriétaire. |
| 2026-11-18 | Thème : bouton rond d'icône en en-tête + menu ; cartes à icône dans Réglages. Le contrôle segmenté n'est plus utilisé pour le thème. | Le contrôle segmenté de trois mots, relégué dans un onglet, a été jugé peu moderne et pas assez accessible. |
| 2026-11-18 | Création. Palette « Terre et sauge » : terracotta `#B84A2E` + sauge `#2F4F43` + sable `#F6EFE7`. Police Outfit. | Choix du propriétaire ; un terracotta plus profond que `#C2553A`, qui n'atteint que 4,51 avec du blanc. |
