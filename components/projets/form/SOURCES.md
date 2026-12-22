# FORM : sources des actifs

| Actif | Origine | Licence |
| --- | --- | --- |
| `public/models/projets/form/bibliotheque.glb` | Bâtiment dessiné et modélisé pour ce projet, `assets-src/projets/form/modele.py` (Blender), exporté par `cuire.py`, compressé avec gltf-transform (meshopt) | Création du studio |
| `public/models/projets/form/lumiere-*.webp` | Lumière du ciel (R), des lampes (V) et du jour entrant (B), calculée dans Cycles par `assets-src/projets/form/cuire.py` | Création du studio |
| `public/img/projets/form/plan*.svg`, `coupe.svg`, `travers.svg` | Tracés depuis le modèle par `assets-src/projets/form/dessins.py` (`plan.svg` réunit les trois couches) | Création du studio |
| `public/img/projets/form/vue-*.webp`, `apercu-*.webp`, `partage.jpg` | Captures de la scène en temps réel du projet | Création du studio |
| Façades de la ligne de sol, personnages, pictogrammes | Dessinés en SVG dans le code | Création du studio |
| `public/fonts/projets/form/plaster.woff2` | Plaster, Sorkin Type Co, via `@fontsource/plaster` | SIL Open Font License 1.1 |
| `public/fonts/projets/form/jost.woff2` | Jost*, Owen Earl (indestructible type*), via `@fontsource-variable/jost` | SIL Open Font License 1.1 |

Ordre de fabrication : `modele.py`, `dessins.py`, puis `cuire.py` étape par étape (voir son en-tête), avec `TMP_FORM` pour le dossier de travail.
Les bâtiments, l'agence et les mesures affichées sont imaginés pour ce concept.
