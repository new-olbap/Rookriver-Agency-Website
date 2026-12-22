# Maison Aube, sources

| Actif | Origine | Licence |
| --- | --- | --- |
| `public/fonts/projets/maison-aube/kalnia.woff2` et les chiffres brodés de la nappe | Kalnia, The Kalnia Project Authors (Frida Medrano), paquet `@fontsource-variable/kalnia`, réduit au latin | SIL Open Font License 1.1 |
| `public/fonts/projets/maison-aube/commissioner.woff2` | Commissioner, The Commissioner Project Authors (Kostas Bartsokas), paquet `@fontsource-variable/commissioner`, réduit au latin | SIL Open Font License 1.1 |
| `public/img/projets/maison-aube/*` | Rendus du studio : table modélisée et éclairée par `assets-src/projets/maison-aube/table.py` (Blender, Cycles), aucune texture ni aucun modèle extérieur | Rook & River |

Refaire les images : `rendre.sh` (rendus, avec `BLENDER`, `TRAVAIL`, `POLICE`), `encoder.py`, `finir.mjs`, puis `poses.mjs` et `finir.mjs --poses` quand la page tourne.

Noms des fichiers : `l` cadrage large, `h` cadrage haut (téléphone) ; `est`, `ouest`, `lampe`, `bougie` une source de lumière chacun, `sHHMM` en minutes le soleil, `plan` opacité et distance ; `l-0540` la table à 9 h, toute faite ; `d` détails, `c` lumières séparées, `v` vignettes.
