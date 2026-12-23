# Rapport de performance

Mesures du 23 décembre 2026, sur la version de production du commit `7b8709e`, servie en local. Les six pages dont le code a changé en dernier (accueil, automatisations, tarifs, configurateur, Éclat, Orbit) ont été remesurées  ; pour les autres, seules des règles de style pour petits écrans avaient bougé entre leur mesure et ce commit. Le site a changé ensuite, surtout le Labo sans carte graphique : relancer `node scripts/mesurer.mjs` avant de citer ces chiffres.

**À savoir avant de lire.** La machine de mesure a 4 cœurs et **pas de carte graphique** : la 3D y est calculée par le processeur, ce que vivent seulement les rares visiteurs sans carte graphique. Les poids, la stabilité de la page, le travail du fil principal et la mémoire sont donc de vraies mesures. La cible de **60 images par seconde n'est pas vérifiée** : elle demande un vrai téléphone et un vrai ordinateur. La page `/coulisses` affiche les images par seconde de l'appareil qui la regarde, c'est le moyen le plus simple de le savoir.

## En bref

| Sujet | Mesuré | Verdict |
| :-- | :-- | :-- |
| Accessibilité, bonnes pratiques, SEO (Lighthouse) | 100 sur 100 aux trois, sur les sept pages essayées, ordinateur et téléphone | Atteint |
| Sauts de mise en page (CLS) | 0,077 au plus sur ordinateur, 0,049 au plus sur téléphone, sur 24 pages | Sous la limite de Google (0,1) |
| Premier texte sur un téléphone lent, réseau lent | Entre 2,0 et 2,6 s sur les sept pages essayées | Bon ou presque : Google demande 2,5 s |
| Poids d'une page (texte, code, styles, polices) | De 286 à 359 ko ; 577 et 592 ko pour Velocity et Éclat, où la bibliothèque 3D arrive avec la page | Léger |
| Images et 3D du premier écran | De 113 ko à 1,6 Mo sur ordinateur, de 37 ko à 1,5 Mo sur téléphone | Arrivent après le texte |
| Travail du processeur à chaque image, en défilant | De 1,8 à 18,5 ms sur ordinateur, **sans carte graphique** | 23 pages sur 24 tiennent dans les 16,7 ms d'une image ; l'accueil de justesse, Créations les dépasse |
| Fuites de mémoire | Aucune trouvée en tournant en boucle sur onze pages | Bon |
| Performance (Lighthouse) | 96 à 100 sur ordinateur, 79 à 96 sur téléphone ; **accueil : 60 et 54** | Accueil à remesurer sur un vrai appareil |
| 60 images par seconde | **Non vérifié** : pas de carte graphique ici | À mesurer chez vous |

## 1. Lighthouse

Outil de Google, version 12.8.2, dans Chromium. En « téléphone », il simule une connexion 4G lente et un processeur quatre fois plus lent.

| Page | Écran | Performance | Accessibilité | Bonnes pratiques | SEO | Premier texte | LCP | Blocage | CLS |
| :-- | :-- | --: | --: | --: | --: | --: | --: | --: | --: |
| / | téléphone | 54 | 100 | 100 | 100 | 1,7 s | 2,9 s | 90 140 ms | 0 |
| /contact | téléphone | 82 | 100 | 100 | 100 | 1,2 s | 3,3 s | 410 ms | 0 |
| /creations | téléphone | 87 | 100 | 100 | 100 | 1,1 s | 3,9 s | 100 ms | 0 |
| /faq | téléphone | 96 | 100 | 100 | 100 | 1,1 s | 2,6 s | 90 ms | 0 |
| /creations/majstock | téléphone | 79 | 100 | 100 | 100 | 2,0 s | 5,2 s | 60 ms | 0 |
| /particuliers | téléphone | 87 | 100 | 100 | 100 | 1,2 s | 4,1 s | 60 ms | 0 |
| /tarifs | téléphone | 80 | 100 | 100 | 100 | 1,4 s | 3,6 s | 400 ms | 0 |
| / | ordinateur | 60 | 100 | 100 | 100 | 0,4 s | 0,8 s | 38 920 ms | 0 |
| /contact | ordinateur | 99 | 100 | 100 | 100 | 0,3 s | 0,7 s | 80 ms | 0 |
| /creations | ordinateur | 96 | 100 | 100 | 100 | 0,3 s | 1,3 s | 0 ms | 0 |
| /faq | ordinateur | 100 | 100 | 100 | 100 | 0,3 s | 0,7 s | 0 ms | 0 |
| /creations/majstock | ordinateur | 99 | 100 | 100 | 100 | 0,5 s | 1,0 s | 0 ms | 0,017 |
| /particuliers | ordinateur | 99 | 100 | 100 | 100 | 0,3 s | 0,9 s | 0 ms | 0 |
| /tarifs | ordinateur | 99 | 100 | 100 | 100 | 0,3 s | 0,7 s | 0 ms | 0 |

**L'accueil** perd ses points pour une seule raison : ici, la 3D est calculée par le processeur, qui n'a plus de temps pour le reste. Avec une carte graphique, ce travail ne passe pas par lui. C'est la première note à refaire une fois le site en ligne.

Sur téléphone, le LCP de ce tableau est pessimiste : le calcul suppose que la page attend tout son code avant d'afficher son plus grand élément. Elle ne l'attend pas, la mesure suivante le montre.

### Le même téléphone, vraiment ralenti

Le tableau du dessus vient d'un calcul : l'outil charge la page à pleine vitesse, puis estime ce que donnerait une connexion lente. Ici, le réseau (1,5 Mbit/s, 0,56 s d'attente à chaque demande) et le processeur (quatre fois plus lent) sont ralentis pour de bon.

| Page | Premier texte | LCP | Blocage |
| :-- | --: | --: | --: |
| / | 2,5 s | 2,5 s | — |
| /contact | 2,0 s | 2,0 s | 330 ms |
| /creations | 2,0 s | 2,0 s | 270 ms |
| /faq | 2,0 s | 2,0 s | 132 ms |
| /creations/majstock | 2,6 s | 2,6 s | 232 ms |
| /particuliers | 2,6 s | 2,6 s | 122 ms |
| /tarifs | 2,3 s | 2,3 s | 205 ms |

Google juge bon un LCP de 2,5 s ou moins. Quatre pages y sont ; l'accueil, MajStock et Particuliers le dépassent de peu (2,54 à 2,60 s).

- **Accueil** : pas de valeur de blocage. Sans carte graphique, la page ne se repose jamais assez longtemps pour que l'outil la calcule.
- **Blocage** : 330 ms au plus, sur Contact. Tarifs était à 1 151 ms avant la dernière version : ses matières se peignent maintenant par petites tranches, et la page est à 205 ms.

## 2. Page par page, sur ordinateur

| Page (1440x900) | La page, ko | dont scripts | Images et 3D, premier écran | Préparé pour la suite | En descendant | LCP, ms | CLS | Script par image, ms | Tout le fil, ms | Mémoire, Mo |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| / | 323 | 214 | 1567 | 348 | 1176 | 104 | 0,013 | 1,5 | 15,9 | 877 |
| /creations | 286 | 193 | 1340 | 335 | 1302 | 116 | 0,002 | 1,2 | 18,5 | 639 |
| /sites-web | 330 | 216 | 1440 | 215 | 388 | 88 | 0,077 | 0,4 | 2,4 | 637 |
| /intelligence-artificielle | 323 | 210 | 1409 | 236 | 494 | 104 | 0,036 | 0,5 | 2,6 | 639 |
| /automatisations | 334 | 222 | 1425 | 229 | 615 | 124 | 0,000 | 0,4 | 2,9 | 714 |
| /particuliers | 326 | 215 | 609 | 226 | 166 | 152 | 0,000 | 0,3 | 1,8 | 541 |
| /professionnels | 359 | 230 | 140 | 230 | 137 | 124 | 0,005 | 0,5 | 3,6 | 468 |
| /studio | 309 | 209 | 145 | 225 | 166 | 84 | 0,000 | 0,3 | 1,9 | 509 |
| /labo | 291 | 197 | 173 | 226 | 166 | 76 | 0,000 | 3,3 | 9,2 | 431 |
| /tarifs | 337 | 228 | 113 | 225 | 166 | 100 | 0,000 | 0,5 | 3,9 | 504 |
| /configurateur | 316 | 213 | 1344 | 222 | 166 | 120 | 0,000 | 0,8 | 3,5 | 553 |
| /contact | 335 | 238 | 147 | 227 | 183 | 80 | 0,001 | 0,6 | 2,2 | 444 |
| /faq | 298 | 202 | 140 | 231 | 165 | 72 | 0,005 | 0,7 | 7,3 | 455 |
| /identite | 311 | 206 | 247 | 222 | 144 | 124 | 0,000 | 0,5 | 3,1 | 503 |
| /coulisses | 295 | 196 | 1122 | 226 | 171 | 108 | 0,000 | 0,5 | 3,0 | 612 |
| /creations/majstock | 314 | 201 | 657 | 250 | 196 | 196 | 0,017 | 0,3 | 2,0 | 538 |
| /creations/penelope | 316 | 214 | 318 | 254 | 189 | 120 | 0,023 | 2,2 | 9,3 | 759 |
| /creations/eclat | 592 | 481 | 279 | 251 | 297 | 140 | 0,021 | 0,9 | 6,2 | 687 |
| /creations/orbit | 314 | 208 | 262 | 246 | 251 | 316 | 0,073 | 0,4 | 3,4 | 492 |
| /creations/maison-aube | 304 | 202 | 1365 | 247 | 351 | 148 | 0,039 | 0,3 | 2,0 | 702 |
| /creations/form | 308 | 199 | 1025 | 249 | 208 | 108 | 0,021 | 0,7 | 2,2 | 603 |
| /creations/velocity | 577 | 475 | 633 | 261 | 249 | 116 | 0,069 | 0,4 | 5,1 | 731 |
| /creations/flow | 351 | 215 | 259 | 258 | 248 | 148 | 0,022 | 0,7 | 6,6 | 837 |
| /creations/individual | 309 | 208 | 193 | 251 | 309 | 224 | 0,065 | 0,4 | 2,3 | 488 |

## 3. Page par page, sur téléphone

Processeur ralenti quatre fois.

| Page (390x844) | La page, ko | dont scripts | Images et 3D, premier écran | Préparé pour la suite | En descendant | LCP, ms | CLS | Script par image, ms | Tout le fil, ms | Mémoire, Mo |
| :-- | --: | --: | --: | --: | --: | --: | --: | --: | --: | --: |
| / | 323 | 214 | 1469 | 244 | 571 | 248 | 0,000 | 15,3 | 86,7 | 633 |
| /creations | 286 | 193 | 1252 | 335 | 1391 | 188 | 0,012 | 6,2 | 66,2 | 520 |
| /sites-web | 330 | 216 | 1386 | 213 | 454 | 188 | 0,038 | 2,7 | 16,0 | 434 |
| /intelligence-artificielle | 323 | 210 | 1308 | 236 | 575 | 356 | 0,000 | 2,3 | 13,3 | 455 |
| /automatisations | 334 | 222 | 1340 | 229 | 714 | 260 | 0,000 | 2,0 | 14,4 | 503 |
| /particuliers | 326 | 215 | 336 | 226 | 264 | 256 | 0,000 | 1,0 | 7,2 | 374 |
| /professionnels | 359 | 230 | 59 | 230 | 218 | 220 | 0,000 | 1,6 | 13,1 | 361 |
| /studio | 309 | 209 | 104 | 225 | 207 | 176 | 0,006 | 1,2 | 11,9 | 367 |
| /labo | 291 | 197 | 75 | 226 | 264 | 156 | 0,000 | 2,1 | 34,7 | 308 |
| /tarifs | 337 | 228 | 47 | 225 | 233 | 236 | 0,000 | 1,3 | 9,2 | 359 |
| /configurateur | 316 | 213 | 1246 | 222 | 264 | 180 | 0,000 | 4,6 | 25,5 | 405 |
| /contact | 335 | 238 | 37 | 227 | 294 | 164 | 0,004 | 1,7 | 9,5 | 315 |
| /faq | 298 | 202 | 59 | 231 | 246 | 152 | 0,000 | 2,0 | 19,1 | 347 |
| /identite | 311 | 206 | 149 | 222 | 242 | 268 | 0,002 | 1,6 | 9,7 | 373 |
| /coulisses | 295 | 196 | 1039 | 226 | 252 | 168 | 0,000 | 1,5 | 14,5 | 450 |
| /creations/majstock | 314 | 201 | 559 | 250 | 294 | 340 | 0,000 | 0,9 | 6,4 | 408 |
| /creations/penelope | 316 | 214 | 310 | 254 | 306 | 232 | 0,000 | 19,8 | 54,5 | 752 |
| /creations/eclat | 592 | 481 | 186 | 251 | 395 | 528 | 0,004 | 1,6 | 25,9 | 477 |
| /creations/orbit | 314 | 208 | 164 | 246 | 349 | 872 | 0,049 | 1,0 | 7,1 | 411 |
| /creations/maison-aube | 304 | 202 | 1043 | 247 | 466 | 280 | 0,000 | 0,9 | 9,0 | 554 |
| /creations/form | 308 | 199 | 847 | 249 | 306 | 284 | 0,001 | 2,1 | 16,2 | 400 |
| /creations/velocity | 577 | 475 | 475 | 261 | 295 | 240 | 0,012 | 1,7 | 25,4 | 495 |
| /creations/flow | 351 | 215 | 161 | 258 | 288 | 356 | 0,001 | 2,1 | 18,3 | 535 |
| /creations/individual | 309 | 208 | 95 | 251 | 407 | 256 | 0,001 | 1,3 | 8,0 | 367 |

Comment lire ces deux tableaux :

- **La page** : son texte, ses scripts, ses styles et ses polices, compressés.
- **Images et 3D, premier écran** : ce qui arrive ensuite, sans rien faire pendant huit secondes. Le texte est déjà lisible.
- **Préparé pour la suite** : les pages dont le lien est visible. C'est ce qui rend les changements de page immédiats. Rien n'est préparé quand le visiteur a demandé d'économiser ses données.
- **LCP** : moment où le plus grand élément du premier écran est affiché. Ici sans connexion lente, donc à comparer d'une page à l'autre et non à celui d'un visiteur.
- **CLS** : ce qui saute tout seul pendant la lecture, sur les cinq pires secondes, comme Google le compte. Il demande moins de 0,1.
- **Script par image** : le travail de nos programmes à chaque image, en défilant du haut en bas. À 60 images par seconde, une image dure 16,7 ms.
- **Tout le fil** : la même chose avec les styles, la mise en page et le dessin.
- **Mémoire** : le navigateur entier après le défilement, 3D calculée par le processeur comprise.

## 4. Mémoire en naviguant

Une fuite de mémoire se voit quand on visite les mêmes pages en boucle : le total monte à chaque tour.

Cinq pages de texte et d'outils (`/faq`, `/tarifs`, `/contact`, `/studio`, `/labo`), six tours :

| Tour | Mémoire des programmes, Mo | Éléments de la page | Écouteurs | Onglet, Mo |
| :-- | --: | --: | --: | --: |
| 1 | 7,2 | 1098 | 561 | 252 |
| 2 | 7,4 | 1098 | 561 | 264 |
| 3 | 7,7 | 1098 | 561 | 265 |
| 4 | 7,8 | 1098 | 561 | 265 |
| 5 | 7,9 | 1098 | 561 | 261 |
| 6 | 8,0 | 1098 | 561 | 261 |
| Après une demande de mémoire du système | | | | 245 |

Six pages en 3D (`/`, `/sites-web`, `/intelligence-artificielle`, `/creations/velocity`, `/creations/form`, `/creations/eclat`), quatre tours :

| Tour | Mémoire des programmes, Mo | Éléments de la page | Écouteurs | Onglet, Mo |
| :-- | --: | --: | --: | --: |
| 1 | 14,2 | 3091 | 742 | 382 |
| 2 | 15,1 | 3106 | 749 | 472 |
| 3 | 15,6 | 3106 | 749 | 505 |
| 4 | 15,9 | 3106 | 749 | 544 |
| Après une demande de mémoire du système | | | | 413 |

Les éléments et les écouteurs ne bougent plus après le deuxième tour : rien ne s'accumule dans nos programmes. Leur mémoire monte encore d'un demi-mégaoctet au plus par tour, de moins en moins vite : c'est la réserve de pages déjà vues que garde Next.js.

L'onglet, lui, grossit pendant la visite des pages en 3D. Ce sont les images de la tour, que Chromium garde décodées au cas où, et qu'il rend dès que l'ordinateur manque de mémoire : c'est la dernière ligne du tableau. Sur l'accueil seul, chaque retour ajoute environ 18 Mo de cette réserve.

## 5. Ce que demandait le cahier des charges

| Demandé | Dans le site |
| :-- | :-- |
| Trois niveaux automatiques | Performance, Équilibré, Cinéma. Choisis au départ selon la carte graphique, le nombre de cœurs, la mémoire et l'économie de données ; réglables à la main dans « Réglages ». |
| Définition adaptée, qualité dynamique | Toutes les 50 images, ou toutes les 3 secondes quand elles sont plus rares : sous 42 par seconde, la définition baisse de 18 %, puis le niveau ; si elle reste sous 14 au niveau le plus bas, la 3D laisse place à une image fixe. Sans carte graphique, cela a pris 28 secondes sur l'accueil, machine au calme, et les deux expériences du Labo les plus lourdes montrent leur image tout de suite. Au-dessus de 57, elle remonte peu à peu. Un navigateur bridé à 30 images par seconde (économie d'énergie d'un iPhone) est reconnu : il garde sa netteté. Le réglage trouvé est gardé quand la page se redessine : avant, chaque réponse du configurateur remettait la netteté au maximum, et un téléphone lent devait tout recommencer. |
| Compression des modèles | Meshopt sur les cinq modèles, puis gzip : la tour passe de 686 à 402 ko, les salles de 639 à 278, la bibliothèque de Form de 803 à 374, la voiture de 664 à 300, le flacon de 74 à 39. Draco n'est pas ajouté, il ferait le même travail avec un second décodeur. |
| Textures compressées | WebP, en deux tailles : 2048 pixels au niveau Cinéma, 1024 aux deux autres. |
| KTX2 | Non retenu. Son décodeur ajoute 260 ko à télécharger, plus que toutes les textures de la tour sur téléphone (241 ko). Il ferait gagner de la mémoire graphique ; à reprendre si de grandes textures s'ajoutent. |
| Instances | Freux de l'accueil, godets de la noria, branches des jantes et filets d'air de la voiture, rayons du flacon, traits de la maquette : un seul ordre de dessin pour toutes les copies. |
| Tri hors champ | Celui de Three.js, laissé actif. |
| Niveaux de détail | Non retenus : chaque scène montre un seul objet, vu de près. C'est la définition, les reflets et les ombres qui changent selon le niveau. |
| Chargement différé | Une scène se charge quand elle approche de l'écran. Le menu, la palette de commandes, la fonderie, les laboratoires et chaque scène ont leur propre fichier. |
| Découpage du code | Par page. Chaque projet a sa route, donc ses styles, ses polices et sa 3D ne pèsent sur aucune autre. |
| Priorité des ressources | Le texte et l'image fixe d'abord, la 3D ensuite, par-dessus. |
| Enrichissement progressif | Sans WebGL, une image fixe. Sans JavaScript, les textes, les prix et les liens restent. |
| Images adaptées à l'écran | Deux tailles par grande image, en AVIF ou WebP. |
| Boucle de rendu économe | Une seule boucle pour toute la page, qui s'arrête quand plus rien ne bouge. |
| Pause hors écran | Chaque scène cesse de dessiner dès qu'elle sort de l'écran. |
| Fuites de mémoire | Mesurées, voir la partie 4. |
| Mouvement réduit | Suit le réglage de l'appareil, modifiable dans le site. |
| Précompilation des nuanceurs | Essayée avec `compileAsync`, puis retirée : sur l'accueil, la plus longue tâche passait de 1,6 à 3 secondes en rendu logiciel. Les nuanceurs se compilent derrière l'image fixe, et la 3D ne la remplace qu'à sa troisième image dessinée. |

## 6. Ce qui n'a pas été mesuré ici

- La fluidité réelle sur une carte graphique, un iPhone, un Android, un Mac.
- La vitesse dans Safari et Firefox. L'affichage et les gestes y ont été vérifiés, avec WebKitGTK 2.52 (le moteur de Safari) et Firefox 162 sous Linux, mais sans carte graphique : leurs chiffres n'auraient pas de sens.
- Les temps d'affichage chez un vrai hébergeur, avec de vrais visiteurs.

Pour le faire une fois le site en ligne : ouvrir `/coulisses` sur chaque appareil et lire « images par seconde », puis passer l'adresse dans [PageSpeed Insights](https://pagespeed.web.dev/).

## 7. Refaire ces mesures

```bash
npm run build
```

```bash
npm start
```

Puis, dans une autre fenêtre :

```bash
node scripts/mesurer.mjs 1440x900
```

```bash
LENT=4 node scripts/mesurer.mjs 390x844
```

Les tableaux des parties 2 et 3 sortent tels quels.
