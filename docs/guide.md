# Guide du site Rook & River

À lire avant de créer ou de modifier une page. Le cahier des charges condensé est dans `docs/brief.md`.

## L'idée

Rook, la tour. River, l'eau. En français, cela fait un château d'eau : on le bâtit une fois, puis l'eau descend toute seule. C'est exactement ce que vend l'agence (des sites solides, des automatisations qui coulent de source).

Tout le site obéit à deux lois :

- **La tour** : lignes droites, angles vifs, mouvements rectilignes qui s'arrêtent net (`--tour`).
- **La rivière** : une seule courbe à la fois, mouvements qui glissent et ralentissent longtemps (`--riviere`).

Ce qui est taillé s'use au contact de l'eau : c'est l'axe `EROS` de la police, le coin des formes, la patine du cuivre.

## Ce qu'on ne fait pas

- Pas de fond crème avec serif et terracotta, pas de noir avec un seul accent fluo, pas de dégradé violet ou bleu, pas de verre dépoli.
- Pas de grille de cartes identiques aux coins arrondis, pas de rangée de trois chiffres clés, pas de petites capitales espacées au-dessus des titres, pas de numéros 01 02 03 décoratifs, pas de petits textes en police à chasse fixe.
- Pas de flèche collée aux liens, pas de mot isolé en italique ou en couleur dans un titre, pas de points médians entre des mentions.
- Pas de fondu-glissé vers le haut sur chaque bloc : chaque arrivée a une raison (voir `Revele`).
- Pas de sphères flottantes ni de particules sans fonction. Pas d'emoji. Pas de photo de stock.
- Aucune phrase creuse. Une phrase dit ce que l'objet fait, avec des mots de tous les jours. Le bouton dit ce qui va se passer.
- Aucun client, avis, chiffre de résultat ou membre d'équipe inventé. Un projet fictif porte « Concept studio ». Une donnée d'exemple est annoncée comme telle. Un prix est une estimation et vient de `content/tarifs.ts`.
- Français : apostrophe typographique ’, guillemets « », espace insécable avant : ; ? ! et entre un nombre et son unité (45 €, 2 h 48), posée par `npm run typo`. Dans une question, un gluon (`\u2060`) après le trait d'union évite « vais- / je » en fin de ligne. L'anglais est réécrit, pas traduit mot à mot.

## Organisation

- `content/` : presque tout ce que l'équipe modifie (textes communs, routes, projets, tarifs, studio). Les textes sont des objets `{ fr, en }` (type `L`).
- `app/[lang]/<nom français>/page.tsx` : une page. Elle exporte `generateMetadata` avec `meta(lang, route, titre, description)` de `lib/seo.ts`, puis un composant serveur asynchrone : `const { lang } = await params`. Les URL anglaises viennent de `content/routes.ts`.
- `components/` : un composant, un fichier `.tsx`, un fichier `.module.css` à côté. CSS Modules et variables CSS, aucune bibliothèque de style.
- `lib/` : outils sans interface.
- Noms de variables, fichiers et commentaires en français. Un commentaire dit pourquoi, en une ligne, seulement si le code ne le montre pas.

## Jetons (styles/jetons.css)

Couleurs de marque `--nuit --encre --vert --oxyde --cuivre --bronze --chaux --ecume`. Dans une section `data-theme="nuit|chaux|vert|cuivre"`, utiliser les rôles : `--fond` (fond), `--avant` (texte), `--fort` (titres), `--accent`, `--ligne`, `--creux` (fond plus profond).
Corps de texte `--t-geant --t-1 --t-2 --t-3 --t-4 --t-chapo --t-corps --t-petit`. Jamais moins de 15 px. Grille `.grille` de 8 colonnes, marges `--marge`, gouttière `--gouttiere`, respiration verticale `--respiration`.
Polices `--affiche` (Berge, axe `EROS` de 0 taillé à 100 usé, une seule graisse, toujours en `font-weight: 400`) et `--texte` (Literata, 400 à 700). Deux signes se touchent dans un grand titre ? Cela se règle dans `assets-src/berge.py`, table `CRENAGE`, puis on reconstruit la police : jamais avec une espace ou un `<span>` dans la page.

## Briques

- `<Section theme="chaux" eau label="…">` : section avec son climat ; `eau` pose une surface vivante sur son bord haut.
- `<Titre niveau={2} taille={1}>Texte simple</Titre>` : titre gravé, usé par le pointeur. `\n` force un retour. Un seul `niveau={1}` par page.
- `<Bouton vers="contact" | onClick={…} genre="plein|ligne|nu" grand icone="…">`.
- `<Lien vers="tarifs" slug="" suite="#ancre" trait="eau|nav|nu">` : lien interne avec passage d'eau. Jamais de `<a href>` interne écrit à la main.
- `<Revele mode="pose|tire" delai={120} comme="li">` : `pose` pour une pièce qu'on déplace, `tire` pour un tiroir. Ne pas en mettre partout.
- `<Icone nom="agenda" />` : des droites et une seule courbe.
- `data-curseur="Glisser"` : le mot que porte la goutte du curseur quand un geste est possible.
- Classe `.par` avec `--p: .2` : parallaxe native (négatif = plus loin, positif = plus près). Le parent doit masquer ce qui dépasse.
- `lib/mouvement.ts` : `useImage(ref, (t, dt) => …)` boucle partagée qui s'arrête hors écran et derrière un dialogue (rendre `false` quand rien ne bouge, ou un texte qui décrit l'image dessinée : deux fois le même vaut `false`, et la boucle s'endort jusqu'au prochain geste ou au prochain rendu React), `useProgression(ref, p => …, 'collant')` pour les séquences au défilement (avec `position: sticky`), `suivre`, `lisser`, `borner`, `melanger`, `pointeur`. Pour mesurer un élément : `observerTaille(f)` au lieu de `new ResizeObserver(f)` et `quandPolices(element, f)` au lieu de `document.fonts.ready.then(f)`. React retire la page avant d'arrêter ses mesures : sans cette garde, quitter une page lève une erreur.
- `lib/onde.ts` : ligne d'eau physique. `lib/gl.ts` : effet 2D plein cadre en WebGL2 sans three.js. `lib/son.ts` : `jouer('pierre' | 'goutte' | 'vague' | 'cuivre' | 'reussite' | 'erreur')`, muet par défaut.
- `components/scene/Scene.tsx` : toile R3F avec repli, chargement à l'approche, suspension hors écran et réglage automatique. Toujours lui donner un `repli` soigné et une `etiquette`.
- Le pied de page porte déjà un grand appel (« C'est votre tour. », estimer, écrire) sur toutes les pages sauf contact et configurateur : ne pas le répéter juste au-dessus. Une page se termine sur son propre geste, lié à ce que le visiteur vient de manipuler.
- `lib/navigation.tsx` : `useAller()` change de page avec la vague (plus courte à partir de la troisième) ; si la page met plus d'une seconde à venir, l'écran est rendu et un filet de cuivre court en haut. `nommer(el)` désigne la pièce qui voyage d'une page à l'autre (`passage="projet"`), `inonder(cadre, changer)` recouvre un cadre d'une vague pendant que son contenu change.
- `<Temoin slug="penelope" titre={…} />` : bandeau de preuve tiré d'un projet réel, posé sur la page IA (Pénélope) et la page Automatisations (MajStock).
- En-tête : la seconde ligne sous la marque (« & Tarifs ») vient de `suites` dans `content/interface.ts`. Elle passe cinq secondes à l'arrivée, puis revient au survol ou au clavier ; elle n'existe pas sur un écran d'ordinateur de moins de 800 px de haut. Prévoir 7 rem libres en haut d'une page.
- Barre fixe du téléphone : elle prend les couleurs de la section en bas de l'écran et pose une bande pleine de 4,7 rem une fois la page défilée. Son texte prend la vraie couleur de fond de la section. Une section au fond clair ne doit donc jamais porter `data-theme="nuit"`.
- `components/Fonderie.tsx` : le mode caché. On l'ouvre en tapant « cuivre » (« copper » en anglais) n'importe où, ou en cherchant ce mot dans ⌘K. L'énigme de la page Coulisses y mène.
- `lib/hasard.ts` : hasard reproductible, pour qu'un dessin soit le même sur le serveur et dans le navigateur.
- `usePrefs` : `palier` (performance, equilibre, cinema), `reduit`, `heure`, `son`. `useIci()` : `lang`, `route`, `slug`.

## Moteurs partagés

- **Prix** : `content/tarifs.ts` est la seule source, `lib/prix.ts` le seul calcul. `chiffrer(choix)` rend `{ lignes, cuivre, eau, semaines, offre }`, chaque montant est une fourchette `[bas, haut]`. `cuivre` se paie une fois, `eau` chaque mois. `devisOffre('signature')`, `devisProjet('site')`, `tenir(choix)` (tenir dans un budget), `versAdresse` / `depuisAdresse` (estimation dans l'URL), `euros`, `fourchette`, `duree`. Toujours afficher `mention` près d'un prix, et `provisoire` tant que `valide` est faux. Jamais un montant écrit à la main.
- Lien vers le configurateur déjà rempli : `<Bouton vers="configurateur" suite={'?' + versAdresse(choix)}>`.
- **Temps rendu** : `lib/roi.ts` (`calculerRoi`, `vases`, `taches`).
- **Contact** : `lib/contact.ts` (`verifier`, `erreur`, `sujets`, `reponses`, `FICHIERS`, type `Retour`), envoi `POST /api/contact` en `FormData`. Seul `{ etat: 'livre', reference }` autorise à dire que le message est parti.
- **Assistant** : `content/assistant.ts` (dossier d'exemple), `lib/repondre.ts` (recherche locale sans IA), `/api/assistant` (GET dit si une vraie IA est branchée, POST répond ligne par ligne en JSON).
- **La tour en 3D** : `components/tour/Vue.tsx`, à charger avec `dynamic(() => import('@/components/tour/Vue'), { ssr: false })`. On crée `const etat = useMemo(creerEtat, [])` (`components/tour/etat.ts`) et `const plan = useRef<Plan>({ x: 0, h: 1.35, z: 25, fov: 30, sx: .4, sy: horizon(.66), tour: .12, niveau: .35 })` (`components/tour/cadrage.ts`), puis on modifie ces objets : la scène suit en douceur. Repères : la tour monte de 0 à 9,2 ; planchers à 2,2 / 3,9 / 5,6 / 7,3. `etat.ouverture[i]` écarte un étage (0 fermé, 1.7 ouvert) et découvre son mécanisme : 0 machinerie (automatisations), 1 archives (assistants IA), 2 atelier (sites), 3 balancier à médaille (identités). `etat.vanne` règle le débit de la machinerie, `etat.archives = { angle, ouvre, leve }` commande le fichier, `etat.u.uFront.value` (0 à 9.2, 99 = terminée) et `etat.u.uChaud.value` coulent la tour comme du métal en fusion, `uNu` / `uBrun` / `uPoli` / `uAge` changent la matière, `uNuit` allume les fenêtres. La toile est transparente : la section porte `data-theme="ciel"` et un fond `linear-gradient(var(--ciel-haut), var(--ciel-horizon) 66%, …)` dont l'horizon tombe au même endroit que `sy`.

  Plan serré sur un étage : `surEtage(i, { z: 9, sx: .4, part: .5, tour: .2 })`. Image de repli obligatoire : `repli={<Repli nom="automatisations" part={.5} sx={.4} />}` (`components/tour/Repli.tsx`), avec le `part` et le `sx` du plan (`partEtroit`, `sxEtroit` en portrait) : l'image se recadre comme la caméra et rien ne bouge quand la 3D prend le relais, rendue aux quatre lumières par `node scripts/replis.mjs /automatisations automatisations` quand le cadrage est définitif. `trame` dessine les triangles sous la hauteur `etat.u.uCoupe` (page Coulisses). `REDUIT=1` devant la commande photographie l'arrêt en mouvement réduit, `SANS='h1 [aria-hidden]'` retire un texte que la scène dessine elle-même (accueil), et un quatrième argument fait défiler la page de tant de hauteurs d'écran avant la prise. `sx` décentre la tour (0 au milieu, .5 à droite, négatif à gauche). Sous un format portrait, prévoir un autre plan : la tour en haut, le texte en bas.

- **R&R LABS** : une expérience est un dossier de `components/labo/` avec sa fiche (`fiche.ts` : textes et réglages) et sa scène (`Scene.tsx`), inscrits dans `components/labo/index.ts` et `scenes.ts`. L'atelier autour (réglages, plein écran, image, partage, adresse) est commun. Une scène reçoit `valeurs`, `lang`, `actif` et `changer(cle, valeur)`, à appeler quand un geste sur la scène change un réglage : le curseur et le lien partagé restent justes. `rendu.ts` réunit la définition selon la qualité choisie (`finesse`), le repli quand la machine peine (`alleger`) et le passage en couleurs linéaires (`lineaire`). Elle rend une `Poignee` (`image()`, `action()`, `fichier`) dont `fichier` doit rester le même objet d'un rendu à l'autre. `action()` peut rendre une phrase `{ fr, en }` : l'atelier l'affiche et l'annonce. Dans la fiche, `tactile: true` réserve une action aux écrans qu'on touche, et `hasard: [min, max]` resserre ce que tire « Surprenez-moi ».

## Adresses, erreurs, partage

- `content/routes.ts` : le français sans préfixe, l'anglais sous `/en` avec ses propres mots. `href(lang, route, slug)` écrit une adresse, `lire(chemin)` la relit. Une nouvelle page s'ajoute là, dans `app/[lang]/`, puis dans `nomsRoutes`.
- `proxy.ts` envoie toute adresse inconnue vers le jeu 404 (`app/[lang]/not-found.tsx`), avec le bon statut et un texte lisible sans JavaScript.
- `app/[lang]/error.tsx` : une page qui plante garde l'en-tête et le pied, et propose de recommencer.
- `public/img/partage-{fr,en}.jpg` : images de partage, prises sur la vraie scène par `node scripts/partage.mjs`. Un projet a la sienne : `public/img/projets/<slug>/partage.jpg`, et `partage-en.jpg` quand elle montre une phrase.

## Règles techniques

- Composant client seulement quand il y a une interaction. Le texte essentiel est rendu par le serveur et lisible sans JavaScript ni WebGL.
- Sans JavaScript, une phrase en haut de chaque page (`ui.sansJs`) prévient que les démonstrations ne répondent pas, et « Menu » mène au plan du site dans le pied de page (`#plan`). Une commande qui ne servirait à rien se cache avec `:global(html:not(.js)) .maClasse`.
- Un seul contexte WebGL actif par écran. Rien ne tourne hors écran. En mouvement réduit, l'état final est affiché directement, et rien ne bouge tout seul : l'horloge de l'eau est arrêtée, la vue ne suit pas la souris. Une nouvelle animation qui tourne en continu doit donc lire `useReduit()`.
- Tout se fait au clavier et au doigt : cibles d'au moins 44 px, vrai `<button>`, vrai `<input>`, `aria-live` pour les résultats, focus visible, contraste AA.
- Le contraste se mesure avec les animations, réponses et menus ouverts. En mouvement réduit, le fond n'est pas le même : c'est ainsi que des réponses de la FAQ, écrites sur une eau devenue trop sombre, avaient échappé aux contrôles.
- Mobile (390 px) dessiné pour lui-même, pas réduit. Rien ne déborde en largeur. Une barre fixe occupe les 5 rem du bas de l'écran sous 860 px. Elle est pleine, sauf au premier écran des pages qui s'ouvrent sur une image (`IMAGE` dans `components/Entete.tsx`).
- Une page suit la fenêtre dans les deux sens : tablette qu'on tourne, fenêtre qu'on rétrécit. Un cadre dont la largeur vient d'une mesure (`observerTaille`) va donc dans une colonne `minmax(0, …)` : avec `7fr` seul, la colonne ne redevient jamais plus étroite que lui. `npm run e2e` passe chaque page par six largeurs.
- Une page se regarde aussi au retour : descendre, remonter, tourner le téléphone, puis comparer avec la première vue. Ce qui est mesuré pendant que la caméra glisse (texte redessiné dans l'eau de l'accueil) garde donc le repère du moment de la mesure (`uAncre`), et suit ensuite la ligne d'eau.
- Un cadre épinglé plus haut que l'écran (`min-height` au-delà de `100svh`), ou dont le contenu dépasse (`height: 100svh; overflow: hidden`), cache son bas pour toujours, et un panneau collé en haut (le bassin des tarifs) recouvre ce qu'il commande. Un `min-height` en rem tombe donc à 0 dès que l'écran est plus bas que lui (620 px pour la rue de Professionnels). En dessous de 480 px de haut (téléphone couché), le cadre prend `min-height: 0`, et l'outil se range sur deux colonnes : la scène d'un côté, les mots et les réglages de l'autre. À regarder à 844 × 390, 667 × 375, 1280 × 580 et 375 × 553 (petit iPhone, barres dépliées), dans les deux langues. Ce qui ne paraît jamais ne manque sur aucune capture : il faut chercher chaque bouton, comme le fait l'essai « dans une fenêtre basse » de `tests/e2e/parcours.spec.ts`.
- Un texte géant dans une scène épinglée se règle sur la largeur ET sur la hauteur : `min(5.5vw, (100svh - ce qui l'entoure) / (lignes × interligne))`, comme dans `Cases.module.css`. Réglé sur la seule largeur, il sort par le bas d'un écran de portable (1366 × 620) et couvre la suite. À regarder à 1366 × 620, 844 × 390, 390 × 664 et 375 × 553.
- Une carte de hauteur fixe posée dans une scène réglée sur `svh` finit par la croiser ou en dépasser quand la fenêtre baisse. Donner au cadre la place de la carte (`max(…)`, comme `Douane.module.css`), ou une zone qui cède (le message de `Canal.module.css`). À regarder à 1366 × 620 : c'est ce qui reste d'un portable de 1366 × 768 une fois les barres du navigateur ôtées.
- En mouvement réduit, une scène s'arrête sur une seule image : vérifier qu'elle n'y gare rien devant un texte (la voiture de Velocity, la nuit). Un texte caché derrière un dessin n'est ni coupé ni hors de l'écran, aucun contrôle de taille ne le voit : il faut regarder.
- Images dans `public/img` en AVIF ou WebP, `width` et `height` renseignés, `loading="lazy"` sous la ligne de flottaison.
- Pas de nouvelle dépendance npm sans nécessité absolue.
- Pour réécrire l'adresse sans changer de page : `history.replaceState(history.state, '', adresse)`, jamais `null` à la place de `history.state`. Avec `null`, Next abandonne le lien que le visiteur vient de cliquer (`npm run e2e` le vérifie sur Créations).
- Mouvement réduit : le réglage du visiteur passe avant celui de l'appareil. En CSS, écrire `:global(html[data-reduit])`, jamais `@media (prefers-reduced-motion)` seul.
- Couleurs de l'en-tête au premier affichage : `premierTheme` dans `content/interface.ts`. Si la première section d'une page change de climat, mettre cette table à jour (`npm run e2e` le vérifie).
- Un projet a son propre dossier dans `app/[lang]/creations/`, même s'il ne contient que trois lignes : c'est ce qui évite d'envoyer le code des neuf projets à chaque page.
- Dans un fichier `.module.css`, chaque sélecteur contient au moins une classe du fichier. Sinon tout le site de développement répond une erreur 500.
- Un élément animé en CSS se place avec `left` et `top` : `translate` et `transform` écrits dans la même règle sont fondus en un seul, et l'animation efface la position.
- Ce qui bouge tout seul ou avec le défilement garde un coin fixe dans la page et se déplace par `translate` : les % de sa propre taille et les `cqw` du parent suffisent souvent, sans JavaScript. Animer `left`, `top`, `width` ou `margin` compte comme un saut de mise en page, même si l'œil ne le voit pas. Google conseille moins de 0,1 sur les cinq pires secondes ; `scripts/mesurer.mjs` le mesure.
- La vraie hauteur d'un téléphone est plus petite que celle des fiches : dans Safari sur iPhone, barres dépliées, il reste environ 390 × 664 (`100svh`), et 360 × 640 sur un petit Android. Toute scène en plein écran se vérifie à ces deux tailles, pas seulement à 390 × 844. La barre du bas a une hauteur fixe (5,4rem) : ce qui est placé en `svh` au-dessus d'elle finit par la toucher quand l'écran raccourcit. Les règles « barres dépliées » s'écrivent sous `max-height: 760px`, en portrait.
- Un outil se vérifie à ces deux tailles pendant qu'on s'en sert : les réponses, ou le résultat, se voient sans défiler. `npm run e2e` le vérifie pour les six questions du configurateur.
- La netteté des scènes 3D est un état de `Scene` (`components/scene/Scene.tsx`). Ne pas appeler le `setDpr` de React Three Fiber dans `useFrame` : il efface le décentrement de l'objectif (`cadrer`) le temps d'une image, puis le premier rendu React remet la netteté au maximum.
- Les bandeaux fixes de l'en-tête restent à `opacity: .999`. Sous un bandeau tout à fait opaque, Chromium (version 159) oublie de dessiner autant de rangées de pixels au bord opposé d'une toile WebGL.
- Dans une phrase à trous, la ligne peut se couper à côté d'un champ, même devant une espace insécable. Le champ et son unité vont ensemble dans un élément `white-space: nowrap`.
- Au téléphone, le code peut arriver plusieurs secondes après la page. En l'attendant, tout doit déjà se lire et être à sa place : pas de section transparente posée sur une toile encore vide, pas d'étiquette empilée dans un coin (`opacity: 0` jusqu'au premier calcul), les mêmes places de départ en CSS que dans le code, et la vraie hauteur réservée à ce qui se charge plus tard.
- Un modèle 3D se charge avec `useModele` (`lib/modele.ts`) : les fichiers `.glb` sont rangés compressés, `npm test` vérifie qu'ils sont entiers.
- Avant de livrer, mesurer : `npm run build`, `npm start`, puis `BASE=http://localhost:3000 node scripts/mesurer.mjs 390x844` (poids, affichage, script par image, mémoire de chaque page). `docs/performance.md` garde les dernières valeurs.
- Un raccourci connu s'écrit `// shortcut: <limite>, <quand passer à mieux>`. Une logique non triviale laisse un petit test dans `tests/*.test.ts` (`npm test`). Un fichier testé par Node importe les autres avec un chemin relatif et l'extension `.ts`, sauf les imports de types.

## Safari, Firefox et téléphones

- **Textures à virgule flottante** : un iPhone ne lisse pas les textures en 32 bits. Une donnée lue avec `LINEAR` se range en `R16F` ou `RGBA16F`, sinon elle s'affiche par marches ou à plat.
- **Navigateur bridé à 30 images par seconde** (économie d'énergie d'un iPhone, Safari dans un cadre d'un autre site) : `bride()` de `lib/prefs.ts` le reconnaît, et le réglage automatique ne baisse pas la qualité pour rien. Une nouvelle scène passe par `Scene.tsx` ou par `alleger` (`components/labo/rendu.ts`), qui en tiennent compte.
- **Machine sans carte graphique** : le processeur dessine la 3D, comme dans nos essais. Une expérience du Labo dont une image y prend plusieurs secondes lit `useCarte()` (`components/labo/rendu.ts`) au lieu de `webgl` : elle montre son image fixe, sauf si le visiteur a choisi une qualité. Sinon le navigateur se fige, et avec lui les essais de GitHub.
- **Un réglage qui change la hauteur de la page pendant la visite** passe par `surPlace()` de `components/Vie.tsx` : ce qui est au milieu de l'écran garde sa place (un texte en `pointer-events: none` ne compte pas : c'est alors son cadre). Safari ne retient pas la page de lui-même, Firefox pas toujours : l'essayer avec `overflow-anchor: none`.
- **Mesurer la vitesse** n'a de sens que dans une boucle qui tourne : en mouvement réduit, une scène ne dessine qu'une image par geste, et l'attente du visiteur passerait pour une lenteur. De même dans un onglet caché : Firefox y appelle encore la boucle, toutes les 1, 2, 4, 8 secondes.
- **Relief en CSS** : pas de `filter: drop-shadow` autour d'une scène `preserve-3d` ni sur une grande carte, Safari y perce des trous ; une `box-shadow` ou un dégradé radial fait l'ombre. Pas de `preserve-3d` quand les enfants tournent à plat dans le même plan : Safari les cache les uns par les autres.
- **Nombres calculés** écrits dans le HTML du serveur : les arrondir, `+(x).toFixed(4)`. Les moteurs ne donnent pas tous le même dernier chiffre, et React signale l'écart.
- **Menus déroulants** : `appearance: none; background: var(--fleche)`, sinon Safari garde l'habillage du système.
- **Toiles WebGL plein cadre** : `plein()` les laisse transparentes jusqu'au premier dessin. Une toile opaque est noire en attendant.
- **Ombres douces en 2D** : jamais quelques traits translucides empilés, on voit des anneaux de près. Un dégradé radial, ou une image calculée point par point (`ombreTour` dans `components/creations/carte.ts`).
- **L'heure change les couleurs** : le climat `ciel` écrit en sombre à l'aube, le jour et le soir, en clair la nuit. Une couleur posée sur ce fond se vérifie aux quatre heures (réglage « Lumière » du menu).

## La version publiée sur GitHub Pages

`npm run pages` fabrique une copie sans serveur du même site (voir `docs/deploiement.md`). Pour qu'une modification marche dans les deux versions :

- un lien interne s'écrit avec `<Lien>`, qui ajoute le dossier et la barre finale. `href()` n'ajoute que la barre : dans une balise écrite à la main (`<a>`, `<iframe>`), écrire `BASE + href(…)`. Un lien complet à copier vaut `location.origin + BASE + href(…)` (`BASE` vient de `lib/statique.ts`) ;
- « suis-je déjà sur cette page ? » se demande à `dejaLa(url)` (`lib/navigation.tsx`), jamais à `location.pathname` ;
- une phrase qui invite à nous écrire ou promet une réponse se garde par `muet` (`content/studio.ts`), vrai tant que cette version n'a pas d'adresse e-mail ;
- un appel à `/api/…` se garde par `statique`, et l'écran dit franchement ce qui ne peut pas être envoyé ;
- une page qui lit ses paramètres d'adresse sur le serveur (`searchParams`) a son double qui les lit dans le navigateur, avec `useSearchParams()` dans un `<Suspense>` (`AtelierLu`, `ConversationLue`, `ParticuliersLus`) ;
- les tests ouvrent des adresses relatives (`page.goto('./faq')`) ou passent par `adresse(lang, route, slug)` : la même série juge les deux versions.
