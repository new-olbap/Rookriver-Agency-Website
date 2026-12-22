# VELOCITY : sources et licences

| Actif | Origine | Licence |
| --- | --- | --- |
| `public/models/projets/velocity/voiture.glb` | Modélisée pour ce projet dans Blender, en Python : `assets-src/projets/velocity/coque.py` et `voiture.py`, compressée avec gltf-transform (meshopt) | Propriété du studio |
| `public/img/projets/velocity/*.webp`, `partage.jpg` | Captures de notre propre scène 3D (`assets-src/projets/velocity/capture.js`), découpées par `decoupes.py` | Propriété du studio |
| `public/img/projets/velocity/*.svg` | Montagnes et bord de laque tracés par script | Propriété du studio |
| `public/fonts/projets/velocity/anybody.woff2` | Anybody, par Tyler Finck, Etcetera Type Co. Paquet `@fontsource-variable/anybody` 5.3.1 | SIL Open Font License 1.1 |
| `assets-src/projets/velocity/anybody-marques.ttf` | Même police, réduite aux lettres gravées sur la carrosserie | SIL Open Font License 1.1 |
| Ciel, sel, reflets, laque | Écrits en GLSL dans `glsl.ts` et `Voiture.tsx`, aucune image | Propriété du studio |

La voiture, ses performances et son nom sont imaginaires. Aucune marque existante n'est représentée.

Pour refaire les découpes : dans `Voiture.tsx`, au début du `useFrame` de `Regie`, exposer `window.__v = { piste, VUES, scene: etat.scene, config, gl: etat.gl }`, lancer `capture.js`, puis `decoupes.py`, et retirer la ligne.
