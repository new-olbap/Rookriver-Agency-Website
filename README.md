# Rook & River

Site de l'agence Rook & River : sites web, assistants IA, automatisations, identités. Français (`/`) et anglais (`/en`).

La branche `main` est la référence : tout ce qui y arrive est contrôlé, construit, essayé dans un navigateur puis mis en ligne sur <https://new-olbap.github.io/Rookriver-Agency-Website/>. Si une étape échoue, la version d'avant reste en ligne.

## Lancer le site

Il faut Node 22.18 ou plus récent.

```bash
npm install
```

```bash
npm run dev
```

Puis ouvrir <http://localhost:3000>.

## Où trouver quoi

| Dossier | Contenu |
| --- | --- |
| `content/` | presque tous les textes, les tarifs et les informations du studio, à modifier sans toucher au code ([où modifier quoi](docs/modifier.md)) |
| `app/[lang]/` | les pages |
| `components/tour/` | la tour de cuivre, le lac et la lumière en 3D |
| `components/projets/` | deux outils réels (MajStock, Pénélope) et sept concepts |
| `lib/` | moteur de prix, calcul de rentabilité, formulaire de contact, son, mouvement |
| `assets-src/` | scripts Blender et sources qui produisent les modèles de `public/models/`, et `berge.py`, qui produit la police des titres |
| `docs/` | [mise en ligne](docs/deploiement.md), [où modifier quoi](docs/modifier.md), [guide du code](docs/guide.md), [direction artistique](docs/direction-artistique.md), [trois passes de raffinement](docs/raffinement.md), [performances mesurées](docs/performance.md), [captures des pages](docs/captures/), [cahier des charges](docs/brief.md) |
| `tests/` | calculs, prix, formulaires et contenus : `npm test` ; parcours dans un navigateur : `npm run e2e` (la première fois, `npx playwright install chromium`) |
| `scripts/` | version sans serveur pour GitHub Pages, images de secours, images de partage, typographie, mesure du poids et de la fluidité des pages, liens d'acompte |
| `.github/workflows/` | la publication automatique |

## À savoir

- MajStock et Pénélope sont des **outils réels**, terminés, décrits avec les seuls faits de leur dépôt. Les sept autres projets sont des **concepts du studio**, pas des commandes de clients. L'étiquette affichée vient de `reel` dans `content/projets.ts`.
- Les prix sont des **estimations provisoires**, réglables dans `content/tarifs.ts`.
- Le paiement, l'envoi d'e-mails et les réponses libres de l'assistant IA restent éteints tant que ces services ne sont pas branchés : la marche à suivre est dans [Mettre le site en ligne](docs/deploiement.md), partie 4. Ils demandent un serveur : GitHub Pages n'en a pas, et le site le dit au visiteur.
