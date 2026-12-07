# ADR-0017 — Avatar 3D de l'Accueil : three.js (version épinglée, chargé à la demande)

- Statut : Proposée (appliquée à la demande du propriétaire : « un vrai personnage 3D qui réagit à l'utilisateur et à la section de droite » ; à confirmer)
- Date : 2026-12-07
- Décideurs : le propriétaire (choix du vrai 3D après une première mascotte en SVG, jugée insatisfaisante)

## Contexte
La section « Un prix, et pourquoi » de l'Accueil a une colonne de gauche vide face à l'exemple animé. Le propriétaire veut un personnage en 3D qui suit le pointeur et commente la démo. Contraintes : chargement le plus rapide possible (le propriétaire insiste), hors ligne ([ADR-0001](0001-app-hors-ligne-serveur-optionnel.md), [ADR-0013](0013-hors-ligne-pwa.md)), `prefers-reduced-motion` (MOV-01), aucun appel réseau tiers, chaîne d'approvisionnement ([ADR-0015](0015-visite-guidee-driverjs.md)).

## Options considérées
1. **three.js** (MIT) + `GLTFLoader` + décodeur meshopt, sans surcouche React.
2. **react-three-fiber + drei** : confortable, mais deux dépendances de plus et un poids supplémentaire pour un seul personnage.
3. **Spline / Rive (runtime tiers)** : édition visuelle, mais runtime et modèle hébergés ou propriétaires, plus lourds, dépendance à un service.
4. **Pseudo-3D en SVG + GSAP** (essayé : la mascotte « Malin ») : léger, mais rejeté par le propriétaire.
5. **Vidéo / séquence d'images pré-rendues** : pas de réaction au pointeur.

## Décision
**three.js `0.187.0` épinglé exactement**, sans surcouche, avec `@types/three` à la même version en dépendance de développement. Le modèle est **RobotExpressive** (Tomás Laulhé, **CC0**, retouches de Don McCurdy), 14 animations dont Idle, Yes, Jump, ThumbsUp, Wave, **compressé en meshopt** (464 Ko → 183 Ko) dans `public/assets/models/malin.glb`.

Règles d'usage :
- **Isolation** : seuls `Avatar3D.tsx` (et son chargeur paresseux `Avatar.tsx`) importent three ; imports nommés pour l'élagage.
- **Chargement à la demande** : `React.lazy` + `IntersectionObserver` (marge de 300 px) ; three et le modèle ne sont **jamais** dans le paquet d'entrée ni téléchargés tant que la section n'approche pas.
- **Coût du rendu** : boucle arrêtée hors écran et onglet caché, `powerPreference: "low-power"`, ratio de pixels ≤ 2, libération (`dispose`) au démontage.
- **Dégradation** : absent sous « réduire les animations », sans WebGL, ou si le modèle ne charge pas (la colonne reste vide, la page marche pareil) ; une frontière d'erreur locale empêche tout écran d'erreur global.
- **Accessibilité** : décoratif, masqué aux lecteurs d'écran ; rien d'essentiel n'y est dit.
- Aucune donnée de l'utilisateur n'est lue ni envoyée.

## Conséquences
- (+) Un vrai personnage qui réagit au pointeur et à la démo, sans service tiers.
- (−) Un chunk JavaScript séparé de l'ordre de plusieurs centaines de Ko (à mesurer avec `pnpm build`), chargé seulement par qui fait défiler jusque-là.
- (−) **Pas précaché** (le chunk est exclu de `globIgnores` dans `vite.config.ts`, le modèle n'est pas dans les motifs) : hors ligne et avant une première visite en ligne, l'avatar est absent. Choix assumé pour ne pas doubler le poids d'installation de la PWA (≈ 1 Mo → ≈ 2 Mo précachés) pour un élément décoratif.
- (−) Une dépendance de plus dans une application qui manipule des données financières : risque de chaîne d'approvisionnement, atténué par l'épinglage exact.
- Écart à [ADR-0011](0011-bibliotheque-animation-gsap.md) : les animations du modèle sont jouées par three.js (`AnimationMixer`), pas par GSAP ; seules les constantes (`AVATAR`) vivent dans `motion.ts`.

## Vérification
Poids du chunk et du modèle mesurés au build ; l'accueil sans défilement ne télécharge ni three ni le modèle (onglet Réseau) ; rendu et réactions vérifiés par le propriétaire (L-31) ; sous « réduire les animations » et sans WebGL, la colonne est vide sans erreur.
