# Mettre le site en ligne

Le site existe en deux versions, faites du même code :

- **sans serveur**, sur GitHub Pages : publiée toute seule à chaque envoi sur `main`. Tout se visite et s'essaie, mais rien ne peut être envoyé depuis le site ;
- **avec serveur**, chez un hébergeur qui exécute Node 22.18 ou plus récent : le formulaire, l'assistant IA et les acomptes deviennent possibles. C'est la version à choisir pour l'ouverture commerciale.

Aucun paiement, aucun envoi et aucun service payant n'est actif.

## GitHub Pages, la publication automatique

Adresse : <https://new-olbap.github.io/Rookriver-Agency-Website/>

**Une seule fois**, dans le dépôt : Settings, puis Pages, puis « Build and deployment », Source : **GitHub Actions**. GitHub réserve ce réglage au propriétaire du dépôt.
Avant ce réglage, chaque envoi est contrôlé en entier, mais le dernier travail, « Publier », échoue. Une fois le réglage fait, lancer la première publication : onglet Actions, « Reprendre la publication », « Run workflow ».

Ensuite, à chaque envoi sur `main`, `.github/workflows/deploy.yml` :

1. installe les dépendances, contrôle le code et les calculs (`npm run typecheck`, `npm test`), et pose les espaces insécables qui manqueraient (`npm run typo`) ;
2. fabrique la version sans serveur (`npm run pages`), qui s'arrête si un fichier, une image ou une page citée manque (sauf les chemins composés dans le code, que seuls les essais peuvent voir) ;
3. essaie ces fichiers dans un navigateur, aux six tailles d'écran, ainsi que la version avec serveur ;
4. les publie, puis attend que `version.txt` montre en ligne le commit envoyé.

Un envoi plus récent annule la publication en cours : s'il échoue, on le corrige et on renvoie, car l'annulée ne reprend pas toute seule. Si une étape échoue, rien n'est publié et la version d'avant reste en ligne, sauf pour la toute dernière, qui attend seulement que la version se voie : elle est alors déjà publiée. Tout échec est relancé une fois, aussitôt, par `.github/workflows/reprise.yml`, au cas où une machine de GitHub serait tombée en panne ; s'il se répète, c'est le code qu'il faut corriger. Quand tous les essais sont passés et que seul « Publier » échoue encore, c'est GitHub Pages qui ne répond pas : le même fichier réessaie après 15, 30 puis 60 minutes. Le journal est dans l'onglet Actions ; les captures et les traces d'un essai raté s'y téléchargent pendant 7 jours. Pour relancer sans rien changer : Actions, « Publier le site », « Run workflow ». « Re-run jobs », sur un ancien passage, republie la version de ce passage-là, pas la dernière.

**Voir cette version chez soi :**

```bash
BASE_PATH=/Rookriver-Agency-Website SITE_URL=https://new-olbap.github.io/Rookriver-Agency-Website npm run pages
```

```bash
BASE_PATH=/Rookriver-Agency-Website npm run pages -- servir
```

Elle répond sur <http://localhost:4000/Rookriver-Agency-Website/>, avec les mêmes adresses et la même page 404 que GitHub.

**Ce qu'elle ne fait pas, et ce que le visiteur voit à la place :**

| Fonction | Sur GitHub Pages |
| --- | --- |
| Lettre de contact et demande de devis | la page dit dès le début que l'envoi n'est pas relié ; à la fin, le visiteur copie sa lettre ou télécharge son estimation |
| Les mêmes, avec une adresse e-mail publique | la lettre s'ouvre dans la messagerie du visiteur, déjà écrite, et c'est lui qui l'envoie |
| Assistant IA | les exemples préparés, annoncés comme tels |
| Acomptes Stripe | absents |
| En-têtes de sécurité (CSP et autres) | impossibles à régler chez GitHub Pages |
| Anciennes adresses (`/en/tarifs`) | page 404, avec les liens utiles |
| Plan du site (`/sitemap.xml`) et consignes aux moteurs (`/robots.txt`) | absents : les moteurs suivent les liens des pages |

**Donner l'adresse e-mail et le téléphone publics :** dans le dépôt, Settings, « Secrets and variables », Actions, onglet Variables, créer `CONTACT_EMAIL` et `CONTACT_PHONE`, puis relancer la publication. Ce sont des informations publiques, pas des secrets. Le téléphone fait partie des mentions obligatoires d'un site professionnel : sans lui, le site reste caché des moteurs de recherche.

**Compter les visites :** au même endroit, créer `MESURE_SCRIPT` et `MESURE_SITE` (Plausible ou Umami, voir la partie 4), puis relancer la publication. La page Confidentialité change toute seule.

**Un nom de domaine à vous :** Settings, Pages, « Custom domain ». Relancez la publication aussitôt après (Actions, « Publier le site », « Run workflow ») : d'ici là, le site s'affiche sans style ni images, et ses liens ne répondent pas.

**Moteurs de recherche :** tant que les mentions légales sont incomplètes, chaque page demande à ne pas être indexée. Cette demande disparaît seule quand elles sont remplies.

**Les règles de GitHub :** Pages sert à présenter un projet. GitHub n'autorise pas à y [héberger gratuitement une activité commerciale en ligne ou une boutique](https://docs.github.com/fr/pages/getting-started-with-github-pages/github-pages-limits), et limite le site à 1 Go et à environ 100 Go de trafic par mois. Une vitrine de présentation y a sa place ; pour prendre des commandes ou des acomptes, passez à la version avec serveur.

## 1. À remplir

| Quoi | Où | Tant que c'est vide |
| --- | --- | --- |
| Raison sociale, forme juridique, SIRET, adresse, directeur de la publication, hébergeur, médiateur… | `content/studio.ts`, bloc `legal` | la page Mentions légales affiche la liste de ce qui manque |
| E-mail et téléphone publics | `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE` (sur GitHub : variables `CONTACT_EMAIL`, `CONTACT_PHONE`) | la page Mentions légales les signale et, sur GitHub Pages, tout le site reste caché des moteurs de recherche |
| Une voie de réception des messages | un des services de la partie 4 | le formulaire dit clairement que l'envoi n'est pas branché, et propose de copier le message |
| Prix confirmés | `content/tarifs.ts`, puis `valide = true` | tous les prix portent la mention « provisoire » |
| Adresse définitive du site | `NEXT_PUBLIC_SITE_URL` | les moteurs de recherche et les partages reçoivent une mauvaise adresse |
| Relecture des pages Mentions légales et Confidentialité | `content/legal.ts` | ce sont des propositions de texte, à faire relire par une personne compétente |
| L'équipe et les réseaux, si vous voulez les montrer | `content/studio.ts`, `equipe` et `reseaux` | la page Studio n'en parle pas |

## 2. Vérifier avant d'envoyer

```bash
npm ci
```

```bash
npm run typecheck
```

```bash
npm test
```

```bash
npm run build
```

```bash
npm start
```

Le site répond alors sur <http://localhost:3000>, comme il le fera en ligne. Le parcours complet se fait dans un vrai navigateur, à installer la première fois :

```bash
npx playwright install chromium
```

Puis, dans une autre fenêtre :

```bash
npm run e2e
```

## 3. Choisir l'hébergement de la version avec serveur

### Vercel

1. Créer un projet à partir du dépôt GitHub. Next.js est reconnu tout seul, il n'y a aucun réglage de construction à changer.
2. Coller les variables de `.env.example` dont vous avez besoin (Settings, puis Environment Variables).
3. Ajouter votre nom de domaine, puis mettre cette adresse dans `NEXT_PUBLIC_SITE_URL`.
4. Relancer un déploiement : une variable modifiée n'agit qu'après une nouvelle construction, car la plupart des pages sont préparées à l'avance.

Par défaut, Vercel refuse les envois de plus de [4,5 Mo](https://vercel.com/docs/functions/limitations) ; le formulaire s'arrête à 4 Mo pour cette raison.

### Votre propre serveur

```bash
npm ci && npm run build && npm start -- -p 3000
```

- Laisser le processus sous la garde d'un gestionnaire (systemd, pm2, conteneur) qui le relance.
- Placer devant un serveur web qui gère le HTTPS et transmet `Host`, `X-Forwarded-Host` et `X-Real-IP`. Il doit **remplacer** `X-Real-IP` par l'adresse réelle du visiteur, jamais laisser passer celle qu'il envoie, sinon la limite d'envois se contourne. Le port de Next.js ne doit pas être ouvert à l'extérieur. Le formulaire s'en sert pour refuser les envois venus d'un autre site et pour limiter les abus.
- Cette limite est tenue en mémoire par chaque processus. Avec plusieurs processus, elle devient plus souple ; pour la rendre exacte, remplacer `lib/limite.ts` par un stockage partagé.

## 4. Les services à brancher

Chaque service s'allume quand **toutes** ses variables sont remplies, et reste éteint sinon. Les clés ne vont jamais dans le code ni dans une variable qui commence par `NEXT_PUBLIC_` : celles-ci sont visibles de tous.

| Service | Sert à | Variables | Ce qu'il vous faut |
| --- | --- | --- | --- |
| Resend | recevoir les messages par e-mail, pièces jointes comprises | `RESEND_API_KEY`, `CONTACT_DE`, `CONTACT_A` | un compte et un domaine d'envoi vérifié |
| Zoho Mail | recevoir les messages par e-mail, sans les pièces jointes (leurs noms sont indiqués) | `ZOHO_CLIENT_ID`, `ZOHO_CLIENT_SECRET`, `ZOHO_REFRESH_TOKEN`, `ZOHO_ACCOUNT_ID`, `ZOHO_ZONE`, `CONTACT_DE`, `CONTACT_A` | une application dans la console Zoho, avec le droit d'envoyer |
| n8n | lancer vos propres automatisations à chaque message, fichiers compris | `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET` | un webhook n8n ; vérifier l'en-tête `x-rr-signature` (HMAC SHA-256 du corps reçu) |
| Notion | créer une fiche par message, sans les pièces jointes | `NOTION_TOKEN`, `NOTION_DATABASE_ID`, `NOTION_TITRE` | une intégration interne, invitée dans la base |
| CRM | créer un contact, sans les pièces jointes | `CRM_WEBHOOK_URL`, `CRM_WEBHOOK_TOKEN` | l'adresse d'entrée de votre CRM |
| Base de données | garder une trace, sans les pièces jointes | `BDD_REST_URL`, `BDD_REST_CLE` | une table exposée en REST, par exemple Supabase |
| Google Agenda | poser un rappel à la date souhaitée | `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`, `GOOGLE_CALENDAR_ID` | un compte de service invité dans l'agenda |
| Assistant IA (Anthropic) | faire répondre la démonstration à des questions libres | `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `ASSISTANT_PLAFOND_JOUR` | une clé, le nom d'un modèle et un plafond de dépense chez Anthropic |
| Stripe | encaisser un acompte | `PAIEMENTS_ACTIFS=oui`, `STRIPE_SECRET_KEY`, `LIENS_SECRET` | voir la partie 5 |
| Plausible ou Umami | compter les visites sans cookie | `NEXT_PUBLIC_MESURE_SCRIPT`, `NEXT_PUBLIC_MESURE_SITE` (sur GitHub : variables `MESURE_SCRIPT`, `MESURE_SITE`) | l'adresse du script et l'identifiant du site |

**Bon à savoir**

- Un message n'est annoncé « envoyé » au visiteur que si l'un des services de réception l'a accepté. Google Agenda seul ne compte pas.
- Seuls Resend et n8n transportent les pièces jointes. Sans eux, l'écran dit au visiteur que ses fichiers ne sont pas partis et lui demande de les envoyer par e-mail.
- Un service qui répond par une redirection, ou par une erreur dans une réponse « 200 », compte comme une panne. Donnez l'adresse finale du webhook, en `https`.
- Un service trop lent (plus de 9 secondes) n'est ni un succès ni un échec : l'écran dit que l'on ne sait pas si le message est arrivé.
- Tous les services branchés reçoivent le message. Si l'un tombe, les autres suffisent, et l'erreur est écrite dans le journal du serveur avec la référence du message, sans nom ni contenu.
- Le visiteur ne reçoit pas d'accusé de réception par e-mail. C'est un choix : l'écran donne sa référence.
- La page Confidentialité cite toute seule les services branchés.
- Un outil de mesure qui dépose un cookie ou un identifiant demande un bandeau de consentement, que ce site n'a pas. N'en branchez pas sans l'ajouter.

**Essayer une réception :** remplir le formulaire en ligne avec votre propre adresse, vérifier que la référence affichée arrive bien dans l'e-mail, la fiche ou le CRM, puis recommencer avec une pièce jointe.

## 5. Les acomptes (désactivés)

À n'activer qu'une fois l'entreprise immatriculée, les prix arrêtés et les mentions légales complètes.

1. Commencer avec une clé Stripe **de test**.
2. Remplir `STRIPE_SECRET_KEY` et `LIENS_SECRET` (une longue phrase au hasard), puis `PAIEMENTS_ACTIFS=oui`.
3. Créer un lien, valable 30 jours, avec la référence du devis et le montant en euros :

```bash
LIENS_SECRET="votre phrase" NEXT_PUBLIC_SITE_URL="https://votre-adresse.fr" node scripts/lien-acompte.ts RR-1234 450
```

4. Payer ce lien avec une carte de test, puis seulement passer à la clé réelle.

Le montant est signé : le client ne peut pas le modifier. Aucun bouton du site ne mène au paiement, vous envoyez le lien vous-même. Un lien faux, expiré ou en panne ramène à la page Contact, avec une explication.

**À savoir :** le site ne garde aucune trace des paiements. Le même lien peut donc être payé deux fois pendant ses 30 jours. Vérifiez dans Stripe et remboursez le doublon s'il arrive.

## 6. Après la mise en ligne

- Version avec serveur : ouvrir `/robots.txt` et `/sitemap.xml`, dont les adresses doivent être celles du vrai domaine, puis déclarer le plan du site dans la Search Console de Google.
- Partager l'adresse dans une messagerie pour voir l'image et le titre.
- Ouvrir le site sur un vrai téléphone, un ordinateur modeste, un vrai Safari et un vrai Firefox. Ici, il a été vu dans Chromium, Firefox 162 et WebKitGTK 2.52 (le moteur de Safari) sous Linux, toujours sans carte graphique.
- Mesurer la vitesse réelle (PageSpeed Insights), voir `docs/performance.md` pour les chiffres relevés pendant le développement.

## 7. Revenir en arrière

Sur GitHub Pages, annuler le commit fautif (`git revert`) et l'envoyer sur `main` : la version d'avant est republiée. Sur Vercel, utiliser [Instant Rollback](https://vercel.com/docs/instant-rollback) sur la page du projet : l'ancienne version revient aussitôt. Penser ensuite à réactiver la mise en ligne automatique, que ce retour suspend. Sur votre serveur, revenir au commit précédent et relancer la commande de construction. Le site n'enregistre rien chez lui : aucune donnée n'est à restaurer.
