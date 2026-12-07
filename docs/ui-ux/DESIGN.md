---
version: alpha
name: Prix Malin
description: >-
  Conseiller de prix de vente pour petits commerçants en Côte d'Ivoire. Chaleureux, sobre,
  rassurant sur l'argent. Terre et sauge : un terracotta d'action, un vert sauge de résultat,
  des neutres chauds.
colors:
  light:
    background: "#F6EFE7"
    surface: "#FFFFFF"
    on-surface: "#241915"
    on-surface-muted: "#6B5B52"
    primary: "#B84A2E"
    on-primary: "#FFFFFF"
    secondary: "#2F4F43"
    on-secondary: "#FFFFFF"
    muted: "#EDE3D8"
    border: "#DDD0C3"
    positive: "#2F4F43"
    danger: "#A8321F"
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
    rounded: "{rounded.full}"
    padding: 4px
  segmented-item-on:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.on-primary}"
    rounded: "{rounded.full}"
    height: 48px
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
- **Neutrals** : sable (`background`), blanc (`surface`), encre chaude (`on-surface`), atténué (`on-surface-muted`).
- **Danger** : uniquement pour une erreur de saisie bloquante.

Contrastes contrôlés (AA) : texte/fond 15,0 ; atténué/fond 5,7 ; blanc/terracotta 5,2 ; blanc/sauge 9,0 ; **sur la carte résultat (blanche)** : encre 15,0, atténué 6,4, sauge `positive` 9,0 ; en sombre : encre 14, atténué 7,0, `positive` 8,2 ; **éléments graphiques ≥ 3** (encre 50 % sur la carte : 3,4 en clair, 4,4 en sombre) ; sombre : texte/fond 15,3, atténué 7,9, fond/terracotta 6,2. **Toute nouvelle paire se contrôle** (`designmd lint`) en clair et en sombre ([L-22](../17-lecons-apprises.md)).

L'information ne passe **jamais par la couleur seule** : un verdict a une icône et un texte (RES-04). Thème **système par défaut**, bascule manuelle clair / sombre dans Réglages (EXG-51) ; les deux thèmes se pensent ensemble dès qu'on ajoute un jeton.

## Typography

Une famille : **Outfit** (variable, libre de droits), **auto-hébergée**, sous-ensemble latin + latin étendu (47 Ko au total, NFR-04). Aucune police externe bloquante.

- **Display** (le prix) et **Headline** : poids **léger (300)**, taille ≥ 36 px. Le poids léger est **réservé aux grands textes** : au soleil et sur écran modeste, un texte fin est illisible.
- **Corps** : poids moyen (500), **≥ 16 px** (NFR-07). Libellés en 600.
- **Chiffres tabulaires** partout où des montants s'alignent ou se mettent à jour (`tnum`). Unité (« F CFA ») en petit, à côté du grand chiffre.
- Le texte doit rester **agrandissable** sans casser la mise en page.

## Layout

- **Mobile d'abord**, largeur de contenu ≤ 560 px, marges de 20 px, zones sûres respectées (`env(safe-area-inset-*)`). Tablette et PC réduisent les étapes ; elles n'agrandissent pas les éléments ([16](../16-responsive-et-mouvement.md)).
- **Points de rupture** (Tailwind `md` 768 px, `lg` 1024 px) : la colonne de contenu partagée (`Layout` dans `App.tsx`) s'élargit par paliers — `max-w-xl` (576 px, mobile) → `md:max-w-2xl` (672 px) → `lg:max-w-3xl` (768 px) — sans jamais agrandir le texte ni les cibles (toujours 16 px, toujours 44 px) : c'est de la respiration, pas une nouvelle mise en page. **Calculer** seul va plus loin à `lg` (`lg:max-w-[1200px]`, la largeur maximale de contenu du [doc 16](../16-responsive-et-mouvement.md) « Règles de grille » — au-delà, centré, pour ne pas laisser de grandes bandes vides sur un écran large) pour ouvrir les **deux zones** de la colonne « Étendue » (RSP-02) : saisies à gauche, résultat **collé en haut à droite** (`sticky`) qui se met à jour sans défiler ni changer de page. **Mes prix** gagne une grille de deux colonnes à partir de `md` (voir « Mes prix » ci-dessous). Rail du stepper : son calcul de position fixe (`StepRail`) a sa propre variante `lg:` pour rester aligné sur la colonne élargie. La navigation principale passe en barre fixe **en haut** à `lg` (voir « Navigation principale ») : la colonne de contenu gagne `lg:pt-24` (place sous la barre) et perd l'essentiel de son `pb-32` mobile (`lg:pb-16`), qui n'a plus de pilule flottante à dégager en bas.
- **Cibles tactiles ≥ 44 px** (NFR-06). Le contenu laisse 128 px en bas pour la barre flottante.
- **Largeur à 360 px** (Galaxy A55) : la colonne de la page est `grid-cols-[minmax(0,1fr)]`, bornée à l'écran et non à son contenu ; les libellés de tuiles se coupent (`break-words hyphens-auto`). Aucun défilement horizontal de la page ([L-40](../17-lecons-apprises.md)).
- Échelle d'espacement : 4 · 8 · 16 · 20 · 24 · 32 · 48. Une seule échelle, pas de valeur isolée.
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
- **Autres mouvements GSAP** (durées dans `motion.ts`) : rond du stepper qui rebondit à chaque changement d'état (300 ms) ; trait du stepper qui se remplit de haut en bas (500 ms) ; arcs du demi-cercle dessinés l'un après l'autre (700 ms, décalés de 120 ms) puis glissant vers leur nouvelle longueur (500 ms) ; icône du thème qui pivote (300 ms) ; détail de « Pourquoi ce prix ? » qui se déploie en hauteur (300 ms) et chevron qui pivote (200 ms).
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
- **Stepper vertical** (`step-rail`) : rail en **position fixe, centré à mi-hauteur de l'écran**, à gauche de l'écran Calculer (une colonne de 44 px est réservée dans la mise en page) ; **il ne défile pas** avec les sections. **Seule l'étape en cours est grande** (rond de 36 px, avec son numéro) ; les autres sont de petits ronds de 24 px (coche pour une étape faite, rond vide sinon), tous avec une zone tactile de 44 px, reliés par de courts traits de 24 px. **Au survol et au focus clavier, une info-bulle** (texte 16 px, sobre, sans formule « fait / à faire ») résume l'étape : activité, nombres saisis, prix conseillé, marge et frais ; le même texte est la description accessible du rond. Étapes : Que vendez-vous ? · Vos chiffres · Résultat · Votre marge et le marché. **Teintes neutres** (gris, blanc, noir) ; **seule l'étape en cours** prend la couleur primaire, et il n'y en a qu'une à la fois. États : **verrouillé** (rond gris, désactivé) · **disponible** (rond blanc, liseré, numéro noir) · **en cours** (terracotta, numéro) · **fait** (rond noir, coche blanche). Le trait qui se remplit est noir. Un état n'est jamais porté par la couleur seule (numéro ou coche, `aria-current="step"` sur l'étape en cours). Les étapes verrouillées restent visibles, leur titre est atténué et une consigne dit ce qui les débloque. **Au déblocage** : le trait se remplit (500 ms), le rond rejoue une apparition (zoom, 300 ms) et le contenu de la section entre. Un appui sur un rond ouvert fait défiler jusqu'à sa section (sans animation avec `prefers-reduced-motion`). Tout est sous `motion-safe:`.
- **Choix du type d'activité** (`activity-choice`) : section « Que vendez-vous ? » en tête de l'écran Calculer, **sans carte englobante** : trois tuiles à icône côte à côte (Achat-revente · Je fabrique · Prestation) posées sur le fond ; la choisie passe en terracotta et **fait un petit rebond** (300 ms, pas au premier affichage). L'exemple d'une ligne est lu par les lecteurs d'écran (`sr-only`), faute de place à l'écran sur mobile. `ToggleGroup` shadcn en mode `single`. Le type fixe les défauts de marge, de frais et d'arrondi (docs/15). **Changer de type après avoir ajusté la marge ou les frais ouvre une confirmation** (`AlertDialog` shadcn : « Annuler » / « Changer ») ; les montants saisis ne sont jamais effacés. La carte entre au temps fort « titre » de la chorégraphie, sans nouveau rang.
- **Pastilles de choix** (`pill-choice`) : `ToggleGroup` shadcn en mode `single`, pilules de 44 px de haut, la choisie en terracotta. Servent à la **marge** (10 · 20 · 30 · 40 %) et aux **frais de paiement** (Espèces 0 % · Mobile Money 1 %) dans la section « Votre marge et le marché », sous le résultat, **à plat sur le fond** (filet fin au-dessus, pas de carte). La marge par défaut (25 %) n'a pas de pastille : elle s'affiche en toutes lettres au-dessus. Choisir une pastille recalcule le prix aussitôt.
- **Contrôle segmenté** (`segmented`) pour les choix de 2 à 3 libellés courts : **Prix conseillé / Mon prix**, **HT / TTC**. Pilule `muted`, option active en encre (`foreground`) avec texte `background` ; `ToggleGroup` shadcn en mode `single`, cibles de 44 px. Il se place à droite du libellé et passe à la ligne si la place manque.
- **Lignes de détail** (`cost-lines`, `charge-lines`) : une **liste bordée à lignes séparées par un filet** (`divide-y`), le filet porte la séparation plutôt que des champs en pilule — plus proche d'un **carnet de compte allégé** que d'un tableau ou d'un empilement de cartes. Coût direct, chaque ligne garde trois rangées, toutes **sans fond ni bordure propres** (le filet du `divide-y` suffit) : 1) le **libellé en grand** (`text-lg font-semibold`), champ sans cadre, juste un **filet qui apparaît au focus** (`focus-visible:border-b-2`), et la suppression ; 2) la **quantité et le prix unitaire côte à côte** (« 2 × 1 500 F »), en **jetons plats** (`bg-muted`, sans bordure, 44 px de haut, pas de pilule) séparés par un « × » discret ; 3) **son total** (quantité × prix calculé en direct) en pied de ligne, discret (`text-muted-foreground`), aligné à droite. Pas de légende de colonnes au-dessus : le format « 2 × 1 500 F » se lit de lui-même. Charges : une ligne par charge, montant pour une charge, même traitement plat pour le champ. Les libellés des champs répétés sont lus par les lecteurs d'écran (`sr-only`). **Pastilles de suggestion** (« + Transport ») qui ajoutent une ligne nommée et placent le curseur sur son montant. **Pastilles de charges** à cocher (`aria-pressed`) avec **« Ma rémunération » en tête**, entourée de la couleur primaire tant qu'elle n'est pas cochée. Un total en pied (`font-semibold`). La colonne de saisie plafonne à environ 500 px, y compris dans la zone gauche de Calculer à `lg` (voir Layout) : jamais assez large pour une vraie rangée à colonnes (360 px, NFR-06/07, reste la contrainte qui compte) — raison pour laquelle quantité/prix et le total restent sur des rangées séparées plutôt qu'une seule ligne.
- **Formulaire « Vos chiffres »** (`AmountField`, `DisclosureToggle`) : **trois champs, rien d'autre** à l'écran. Les deux premiers portent les titres « Coûts directs par unité » et « Charges fixes du mois » (en mode Total comme en mode Détail). Chaque libellé a **une icône d'aide « ? » à droite**, sur la même ligne ; aucune bannière de conseil, aucune bascule segmentée. Le détail (coût en lignes, charges en pastilles) se demande par une **barre qui se déplie** sous le champ : fond `muted`, pleine largeur, 48 px, texte à gauche (« Détailler mes coûts », « Détailler mes charges ») et **chevron à droite** (bas = replié, haut = déplié) avec `aria-expanded`. Déplié, le contenu **se déploie en hauteur** (300 ms) et la barre devient « Revenir au total ». « Pourquoi ce prix ? » a la même barre. Les charges partagées (E10) ne sont plus un contrôle segmenté mais un lien discret sous le champ (« Utiliser mes charges partagées », « Saisir mes propres charges »).
- **Rappel de rémunération** (`remuneration-reminder`) : groupe non bloquant sous les charges, bordure primaire fine, deux actions (« L'ajouter », « Continuer »), une seule fois par calcul.
- **Verdict** (`verdict`) : bloc `muted` avec **icône et texte** (triangle : perte à chaque vente ; cercle d'alerte : charges non couvertes ; cercle coché en `positive` : bénéfice), titre en `font-semibold` et une phrase chiffrée. Il n'existe que pour **Mon prix** : le prix conseillé n'a jamais de verdict.
- **Réglages du prix** (carte « Votre marge et le marché ») : marge et frais en pastilles ; **arrondi** par interrupteur (`Switch` shadcn) et pastilles de pas (5 · 25 · 50 · 100 · 500 F) ; **TVA** par interrupteur puis HT / TTC ; **prix du concurrent** facultatif, avec une note d'information sous le prix (jamais un reproche).
- **Feuilles** (`Sheet` shadcn, côté bas, coins supérieurs de 24 px) : **Enregistrer** (nom prérempli, « Mettre à jour » ou « Enregistrer une copie » si le calcul vient d'un prix enregistré) et **Partager** (aperçu du texte, « Partager » natif si le téléphone le propose, « Copier » toujours).
- **Messages d'état** (`sonner`, en haut, texte de 16 px) : « Prix enregistré » avec le lien « Voir », « Résumé copié ». Annoncés aux lecteurs d'écran.
- **Cartes de liste** (derniers prix de l'Accueil) : surface blanche, 24 px, un titre léger (20 px), le prix en grand et une ligne d'informations en `muted-foreground`.
- **Comprendre** (`guide-path`) : la liste est **le chemin du prix**. Les six premiers articles (coût direct, charges fixes, coût de revient, marge, prix, seuil) sont reliés par un trait vertical (un segment par étape) et numérotés de 1 à 6 (ronds neutres encre sur fond, 32 px, **jamais en terracotta**) ; chaque carte blanche (24 px) porte le titre léger, le résumé et le temps de lecture avec un chevron. Sous un titre « À savoir », les deux articles de liste (à compter, cinq erreurs) sont des cartes à icône sans numéro. **Geste** : chaque segment du trait se trace de haut en bas (400 ms) pendant que les ronds apparaissent l'un après l'autre (120 ms d'écart) et que chaque carte glisse de 24 px vers sa place. **Article** : sous le titre, « Étape 4 sur 6 » (pour les six du chemin) et le temps de lecture ; premier paragraphe en plus gros ; l'exemple chiffré est une carte `muted` à icône d'étiquette ; en bas, une carte « Suivant : … » puis « Tous les articles ». Une **barre de lecture** fine en terracotta, collée en haut de l'écran, se remplit avec le défilement (absente sous `prefers-reduced-motion`). Temps de lecture = mots ÷ 200 par minute, 1 minute au moins.
- **Mes prix** (`price-tag`) : chaque prix est une **carte à étiquette**. Ligne 1 : le nom (titre léger, tronqué) et le menu « ⋯ » à 48 px (`DropdownMenu` shadcn : Dupliquer, Supprimer). Ligne 2 : à gauche **l'étiquette de prix** (fond `muted`, coins de 16 px, un œillet rond à gauche comme une vraie étiquette, prix en 30 px et « F CFA »), à droite le type et la date en `muted-foreground`, puis la marge et le verdict avec son icône (jamais la couleur seule). **Suppression sans fenêtre bloquante** : message « Prix supprimé » avec « Annuler » pendant 6 s. **Liste vide** : le même **étal que l'Accueil** avec une étiquette vide (« ? »), une phrase et « Calculer mon premier prix ». À partir de `md` (≥ 768 px, colonne à 672 px), les cartes se rangent en **grille de deux colonnes**, toujours sans agrandir la carte elle-même. **Geste d'entrée** : les étiquettes **s'accrochent** l'une après l'autre (descente de 24 px, légère inclinaison qui se redresse, 500 ms, décalage de 70 ms, 6 rangs au plus), jouées une fois ; filtrer par la recherche ne les rejoue pas.
- **Accueil** : en haut « Reprendre » (carte blanche) quand un calcul est commencé, avec **trois segments** qui montrent combien de nombres sont renseignés ; puis **l'étal** (`home-stall`) : un panneau `muted` aux coins de 24 px, un auvent rayé en haut, **une étiquette de prix suspendue qui affiche le dernier prix enregistré** (« ? » tant qu'il n'y en a pas) et sous l'auvent deux boutons compacts de 48 px (« Calculer un prix » en terracotta, « Tester mon prix actuel » en blanc) ; puis « Mes derniers prix » en **carrousel horizontal** (cartes de 224 px qui laissent voir la suivante, nom, prix en 36 px léger, type en `muted-foreground`) ; enfin « le conseil du moment » en **carrousel animé** (`tip-carousel`) : 5 conseils dans la carte, celui du jour d'abord, chacun lié à son article ; le conseil suivant **glisse depuis la droite** (32 px, 400 ms) toutes les 7 s ; des points de 44 px (le courant s'allonge, terracotta) permettent de choisir, et un bouton pause/lecture (44 px) arrête le défilement ; il s'arrête aussi au survol et au focus, et **n'existe pas sous `prefers-reduced-motion`** (aucun défilement, les points restent). Les conseils masqués sont invisibles et hors de l'arbre d'accessibilité. **Gestes** : l'auvent descend, l'étiquette se balance et son prix se compte de 0 au dernier prix (toucher l'étiquette la balance de nouveau) ; les segments de « Reprendre » se remplissent un à un ; les cartes du carrousel arrivent de la droite l'une après l'autre. Seul le carrousel de conseils défile en continu (pausable) ; sous `prefers-reduced-motion` rien ne bouge.
- **Onboarding** : plein écran sans barre de navigation, trois cartes. **Chaque carte ouvre sur une scène illustrée** (panneau `muted` aux coins de 24 px (rayon des cartes), dessinée en SVG avec les jetons, donc claire et sombre sans fichier image), puis le titre de 36 px, le message de 20 px, des tirets de progression **cliquables** (cibles de 44 px, `aria-current="step"`, « Aller à la carte N ») et une rangée de deux boutons compacts de 48 px : « Retour » en soft (`muted`) à gauche, « Suivant → » en terracotta à droite ; première carte : « Suivant » seul. « Passer » reste en haut à droite. Dernière carte : « Commencer » prend la place de « Suivant », seule issue (l'exemple guidé n'y est plus proposé). **Les scènes viennent du monde du produit, l'étal de marché** : (1) l'étal, un auvent rayé, trois bouteilles de bissap et une **étiquette de prix suspendue** « 450 F CFA » ; (2) trois questions posées en lignes que l'on coche une à une ; (3) un téléphone fermé par un cadenas, un nuage barré. Sans personnages ni photos ; seules les couleurs de marque (terracotta, sauge) et les neutres. Chaque scène a **son propre geste** (voir Motion, « Scènes »). L'illustration est un `role="img"` avec une description (« Un étal de bissap avec une étiquette à 450 F »). **Exemple guidé** : bandeau noir permanent « Exemple », quatre bulles passables dans une carte, calcul essayable dans des stockages séparés (rien ne va dans les données de l'utilisateur).
- **Visite guidée** (`guided-tour`, driver.js, [ADR-0015](../adr/0015-visite-guidee-driverjs.md)) : sur l'écran d'exemple, une carte « Visite guidée » (« Prenez une minute pour voir comment on arrive à 450 F ») propose « Commencer la visite » ; elle devient « Relancer la visite » + « Faire le mien » une fois la visite finie ou fermée. **La visite** met en évidence les vrais éléments : un fond sombre à 60 % découpé autour de l'élément (marge de 8 px, coins de 16 px), et une **bulle** posée contre lui : surface `card`, coins de 24 px, titre léger de 20 px, texte de 16 px, « 2 sur 6 » en `muted-foreground`, « Retour » en pastille soft et « Suivant » en terracotta (48 px), croix de 44 px. Dernière étape sans élément : bulle centrée, bouton « Faire le mien ». L'élément montré reste **touchable** (la marge s'essaie pendant la visite). La bulle suit les thèmes par les jetons ; le halo et le défilement sont **coupés sous `prefers-reduced-motion`**.
- **Bouton d'aide « ? »** (`help-button`) : rond de 44 px, icône seule (`aria-label` « Aide : … »), à côté du libellé qu'il explique ; ouvre une feuille basse avec une définition de 3 à 5 lignes et « En savoir plus » vers l'article.
- **Réglages** (`settings-row`) : chaque section garde son titre léger et pose **une carte blanche de lignes** séparées par un filet. Une ligne = **icône dans un rond `muted` à gauche**, libellé (500) avec une précision en `muted-foreground` si utile, **chevron à droite** quand elle ouvre un écran ; 64 px de haut au moins, toute la ligne se touche. Sections : Thème (trois cartes à icône, la choisie fait un petit rebond), Mon activité, Présentation et aides, Sauvegarde (« Exporter mes prix », avec le nombre de prix ; « Importer un fichier »), Confidentialité (carte à cadenas, une phrase), À propos, Vos données. **À propos est replié** : la barre « Voir les versions » (chevron, `aria-expanded`, déploiement en hauteur) montre les deux versions. **Vos données** est tout en bas : une phrase qui dit ce qui disparaît, puis le bouton d'effacement en bordure `destructive`, avec la boîte de dialogue à confirmation renforcée (taper « EFFACER »). **Geste** : les sections arrivent l'une après l'autre (montée de 20 px, 70 ms d'écart) ; choisir un thème fait rebondir sa carte (350 ms).
- **Bandeaux d'intégrité** (`alert`) : carte `muted` avec une phrase claire et « Compris » quand du stockage abîmé a été écarté.
- **Mon activité** (`share-list`) : mêmes pastilles et lignes que les charges de Calculer, et une phrase d'accueil qui dit le principe (« une seule fois ») et le geste dans Calculer (« Utiliser mes charges partagées »). Sous les charges, « Répartition » est une **liste de produits** : le nom et la part en francs à droite (chiffres tabulaires), **une barre fine** (8 px, piste `border`, remplissage encre, jamais de couleur) dont la longueur est la part des charges, et « 1 000 ventes par mois · 25 % des charges » en `muted-foreground`. Au prorata de ses ventes mensuelles (règle par défaut, Q-27). Sous chaque produit, un champ « % » (entier, 44 px, filigrane = part actuelle) fixe sa part à la main ; la ligne ajoute « · réglé à la main » et un bouton discret « Revenir au calcul automatique ». Sans produit enregistré mais avec des charges, une carte dit que le premier produit portera toutes les charges. **Geste** : les barres se remplissent l'une après l'autre (500 ms, 120 ms d'écart) puis **glissent vers leur nouvelle longueur** quand charges ou ventes changent ; rien sous `prefers-reduced-motion`. Dans Calculer, la bascule devient un lien discret sous le champ des charges (« Utiliser mes charges partagées » / « Saisir mes propres charges ») ; en mode partagé, le champ est remplacé par « Votre part des charges partagées » et un lien pour les modifier. **Invitation** (carte blanche) dès le deuxième produit enregistré, écartable (« Plus tard »).
- **Aide à usage unique** (`tip`, rôle `note`) : bandeau `muted` avec une ampoule, une phrase et **une croix à droite** (bouton rond de 44 px, nom accessible « Compris ») ; une fois fermée, elle ne revient plus (réinitialisable dans Réglages). Une seule aide à usage unique, au premier résultat (« essayez une autre marge »). Les conseils du coût direct et des charges ne sont plus des bannières : ils sont derrière l'**icône d'aide « ? »**, à droite du libellé.
- **Écran de secours** : titre de 36 px, une phrase qui rassure (« Vos données sont intactes »), « Revenir à l'accueil » ; jamais de trace technique.
- **Lancement et mises à jour** : écran de lancement = le logo seul (étiquette de prix blanche sur terracotta, 96 px) sur le fond de la page, intégré au HTML, retiré au premier rendu. **Lien d'évitement** « Aller au contenu » : bouton invisible, qui apparaît en haut à gauche (encre sur fond, pilule) quand il prend le focus. **Mise à jour** : message d'état « Nouvelle version disponible » avec « Mettre à jour », retiré dès qu'un champ prend le focus ; jamais imposée.
- **Navigation principale** (`nav-pill`, `nav-item-active`) : trois liens directs (Accueil, Calculer, Mes prix) **toujours visibles**, Comprendre et Réglages rejoints derrière un bouton **« Plus »** (icône ⋮, menu `shadcn/ui` `DropdownMenu`) — un seul jeu de nœuds dans le DOM pour toutes les tailles, jamais dupliqué. Mobile et tablette : **pilule flottante** en bas, les quatre (3 liens + « Plus ») en icône seule, l'actif en pastille terracotta avec son libellé ; le bouton « Plus » porte lui-même la pastille (et `aria-current="page"`) quand Comprendre ou Réglages est actif, puisque son propre lien n'est pas affiché hors du menu. À partir de `lg` : **barre en haut, pleine largeur**, filet `border-b`, mot-symbole « Prix Malin » à gauche, les **trois liens vraiment centrés** (grille `1fr auto 1fr`, pas calés à droite), et le bouton « Plus » qui **s'échappe de la pilule** (position fixe dans la barre) pour se placer juste à côté du bouton de thème, à l'extrême droite — icône et libellé toujours visibles comme les autres.
- **Bouton de thème** (`theme-button`) : bouton rond **toujours visible en haut à droite** de l'en-tête (comme la cloche des inspirations). **Un clic bascule directement clair ↔ sombre**, sans menu ni liste. L'icône montre le thème affiché (soleil = clair, lune = sombre) et pivote à chaque bascule. Le retour au thème du système se fait dans Réglages. **Un seul bouton dans le DOM** (même contrainte que la navigation) : à partir de `lg`, son enveloppe passe en `fixed` dans l'angle de la barre du haut — même emplacement visuel que les liens, chrome aplati (plus de fond ni d'ombre, `hover:bg-muted` comme les liens) au lieu de la carte ronde du mobile.
- **Cartes de thème** (`theme-card-selected`) : dans l'onglet Réglages, trois cartes à icône (Système, Clair, Sombre), qui entrent une à une ; la carte choisie passe en terracotta. C'est le seul endroit où l'on choisit « Système ».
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
- Pas de flou d'arrière-plan en temps réel, pas d'animation en boucle.
- Pas de photo ni de prénom d'utilisateur ; pas de reprise du texte des inspirations.
- Pas de CSS écrit à la main pour un composant qui existe dans shadcn/ui.
- Pas de valeur isolée hors des échelles (espacement, rayons, durées).

## Journal

| Date | Changement | Raison |
|---|---|---|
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
