# Mettre le site en ligne

Le site est une application Next.js. Il lui faut un hébergeur qui exécute Node 22.18 ou plus récent : un hébergement de fichiers simples ne suffit pas, le formulaire de contact a besoin d'un serveur.

Rien n'a encore été mis en ligne. Aucun paiement, aucun envoi et aucun service payant n'est actif.

## 1. À remplir avant toute publication

| Quoi | Où | Tant que c'est vide |
| --- | --- | --- |
| Raison sociale, forme juridique, SIRET, adresse, directeur de la publication, hébergeur, médiateur… | `content/studio.ts`, bloc `legal` | la page Mentions légales affiche la liste de ce qui manque |
| E-mail et téléphone publics | `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE` | rien ne s'affiche |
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

Le site répond alors sur <http://localhost:3000>, comme il le fera en ligne. Dans une autre fenêtre, le parcours complet dans un vrai navigateur :

```bash
npm run e2e
```

## 3. Choisir l'hébergement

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
| Plausible ou Umami | compter les visites sans cookie | `NEXT_PUBLIC_MESURE_SCRIPT`, `NEXT_PUBLIC_MESURE_SITE` | l'adresse du script et l'identifiant du site |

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

- Ouvrir `/robots.txt` et `/sitemap.xml` : les adresses doivent être celles du vrai domaine. Déclarer le plan du site dans la Search Console de Google.
- Partager l'adresse dans une messagerie pour voir l'image et le titre.
- Ouvrir le site sur un vrai téléphone, un ordinateur modeste, Safari et Firefox : le rendu 3D n'a été vu ici que dans Chromium, sans carte graphique.
- Mesurer la vitesse réelle (PageSpeed Insights), voir `docs/performance.md` pour les chiffres relevés pendant le développement.

## 7. Revenir en arrière

Sur Vercel, utiliser [Instant Rollback](https://vercel.com/docs/instant-rollback) sur la page du projet : l'ancienne version revient aussitôt. Penser ensuite à réactiver la mise en ligne automatique, que ce retour suspend. Sur votre serveur, revenir au commit précédent et relancer la commande de construction. Le site n'enregistre rien chez lui : aucune donnée n'est à restaurer.
