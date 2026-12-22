# Rook & River

Site de l'agence Rook & River : sites web, assistants IA, automatisations, identités. Français (`/`) et anglais (`/en`).

**Chantier en cours.** La branche `chantier` reçoit le travail au fur et à mesure ; la branche `main` recevra la version livrée.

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
| `content/` | tous les textes, les tarifs et les informations du studio, à modifier sans toucher au code |
| `app/[lang]/` | les pages |
| `components/tour/` | la tour de cuivre, le lac et la lumière en 3D |
| `components/projets/` | deux outils réels (MajStock, Pénélope) et sept concepts |
| `lib/` | moteur de prix, calcul de rentabilité, formulaire de contact, son, mouvement |
| `assets-src/` | scripts Blender et sources qui produisent les modèles de `public/models/` |
| `docs/` | [mise en ligne](docs/deploiement.md), [où modifier quoi](docs/modifier.md), [guide du code](docs/guide.md), direction artistique, cahier des charges |
| `tests/` | calculs, prix, formulaires et contenus : `npm test` ; parcours dans un navigateur : `npm run e2e` |
| `scripts/` | images de secours, images de partage, typographie, liens d'acompte |

## À savoir

- MajStock et Pénélope sont des **outils réels**, terminés, décrits avec les seuls faits de leur dépôt. Les sept autres projets sont des **concepts du studio**, pas des commandes de clients. L'étiquette affichée vient de `reel` dans `content/projets.ts`.
- Les prix sont des **estimations provisoires**, réglables dans `content/tarifs.ts`.
- Le paiement, l'envoi d'e-mails et l'assistant IA restent désactivés tant que les clés ne sont pas fournies par variables d'environnement.
