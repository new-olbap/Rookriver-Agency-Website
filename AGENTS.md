<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Publier une modification

`main` est la version en ligne : <https://new-olbap.github.io/Rookriver-Agency-Website/>. Toute modification du site, même petite, suit ces étapes. Ne demandez jamais à l'équipe de publier à la main.

1. Vérifier : `npm run typecheck`, `npm run typo -- --verifie`, `npm test`, puis regarder la page modifiée dans un navigateur, sur ordinateur et sur téléphone, en français et en anglais.
2. Si la modification touche une adresse, une image, une police, le formulaire ou un appel au serveur : `BASE_PATH=/Rookriver-Agency-Website npm run pages`, puis regarder aussi cette version (`BASE_PATH=/Rookriver-Agency-Website npm run pages -- servir`). C'est elle qui est en ligne.
3. Valider avec un message qui dit ce qui change pour le visiteur.
4. Envoyer sur `main`, sans `--force`. Jamais de clé, de secret ni de fichier `.env`.
5. Suivre « Publier le site » dans GitHub Actions jusqu'au bout. En cas d'échec : lire le journal, corriger, renvoyer. La version d'avant reste en ligne pendant ce temps.
6. Ouvrir la page modifiée en ligne et comparer `version.txt` au commit envoyé.

Ce que la version en ligne ne sait pas faire est dans `docs/deploiement.md`.
