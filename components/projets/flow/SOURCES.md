# FLOW : sources des actifs

| Actif | Origine | Licence |
| --- | --- | --- |
| L’atelier, la rue, les personnages, les papiers, les tuyaux, le mot FLOW | Dessinés en SVG dans le code (`Decor.tsx`, `gens.tsx`, `papiers.tsx`, `Enseigne.tsx`, `volant.tsx`) | Création du studio |
| `public/img/projets/flow/avant.webp`, `apres.webp` | Captures de la coupe, à 9 h 37 et à 9 h 27, pour la vignette de la page Créations | Création du studio |
| `public/img/projets/flow/mobile-fr.webp`, `mobile-en.webp` | Captures de cette page à 390 pixels | Création du studio |
| `public/img/projets/flow/partage.jpg` | Image de partage, assemblée depuis la page | Création du studio |
| `public/fonts/projets/flow/afacad-flux.woff2` | Afacad Flux, Kristian Möller, Dicotype, via `@fontsource-variable/afacad-flux` 5.3.1, réduite au latin et aux axes `slnt` et `wght` | SIL Open Font License 1.1 |
| `public/fonts/projets/flow/shantell.woff2` | Shantell Sans, Shantell Martin, Arrow Type, via `@fontsource-variable/shantell-sans` 5.3.1, réduite au latin et aux axes `INFM` et `BNCE` | SIL Open Font License 1.1 |

Les images se refont avec `node assets-src/projets/flow/captures.js <dossier de travail>`, le site étant lancé.
L’atelier, ses gens, leur journée, les prix et les durées sont imaginés pour ce concept.

## Poids affichés dans « Sous le plancher »

Mesure du 22 décembre 2026, 1 ko = 1 000 octets. Code : `Etude.tsx` et ses composants réunis et minifiés par esbuild 0.25, puis `gzip -9`, sans React, Next, zustand ni les briques communes du site : 38,2 ko de JavaScript et 7,7 ko de CSS. Polices et capture : taille des fichiers. Refaire la mesure si le projet change.
