# Modifier le site sans toucher au code

Une modification envoyée sur la branche `main` se met en ligne toute seule, après contrôle (voir [Mettre le site en ligne](deploiement.md)). On peut même la faire dans GitHub : ouvrir le fichier, toucher le crayon, changer le texte, puis « Commit changes ».

Presque tout ce qui se lit sur le site est dans le dossier `content/` ; le tableau ci-dessous dit où est le reste. Chaque texte existe en deux langues, côte à côte : `{ fr: '…', en: '…' }`. On change ce qui est entre les guillemets, on garde le reste.

Trois règles évitent les surprises :

- une apostrophe s'écrit `’` et non `'` à l'intérieur d'un texte, sinon la phrase se coupe ;
- après une modification, `npm run typo` pose les espaces insécables du français, puis `npm run typecheck` et `npm test` disent si quelque chose manque (pour un texte changé dans GitHub, la publication fait tout cela elle-même) ;
- les deux langues se modifient ensemble.

## Où se trouve quoi

| Je veux changer… | Fichier | À savoir |
| --- | --- | --- |
| l'équipe | `content/studio.ts`, `equipe` | vide, la page n'en parle pas ; dès qu'une personne y est, elle apparaît |
| les informations légales, l'adresse, les réseaux | `content/studio.ts` | un champ vide est signalé sur la page Mentions légales |
| un prix, une durée, un coût par mois | `content/tarifs.ts` | c'est la seule source : tarifs, configurateur, pages et PDF suivent |
| la mention « provisoire » | `content/tarifs.ts`, `valide` | `true` quand les montants sont confirmés |
| les offres Essentiel, Signature, Immersion | `content/tarifs.ts` pour les nombres, `content/tarifs-page.ts` pour les mots | |
| les questions du configurateur | `content/configurateur.ts` | |
| les projets présentés | `content/projets.ts`, puis le dossier du projet dans `components/projets/` (voir plus bas pour en ajouter un) | `reel: true` affiche « Projet réel », sans lui c'est « Concept studio » |
| la FAQ | `content/faq.ts` | |
| la page d'accueil | `content/accueil.ts` | |
| une page de service | `content/sites.ts`, `content/ia.ts`, `content/automatisations.ts` | |
| Particuliers, Professionnels | `content/particuliers.ts`, `content/professionnels.ts` | |
| le formulaire de contact | `content/contact.ts` ; ses sujets (« J’ai un projet »…) et ses messages d'erreur sont dans `lib/contact.ts` | |
| une expérience du Labo | `components/labo/<nom>/fiche.ts` pour ses réglages et ses explications, `content/labo.ts` pour la page qui les rassemble | |
| le grand appel en bas des pages (« Une idée floue suffit… ») | `components/Pied.tsx` | |
| les noms gravés sur les blocs de la page Tarifs | `components/tarifs/pile.ts` | |
| les textes légaux | `content/legal.ts` | changer aussi `miseAJour` |
| les boutons, le menu, les messages communs | `content/interface.ts` | |
| le titre et la description d'une page dans Google | `app/[lang]/<nom de la page>/page.tsx`, à la ligne `meta(…)` | de 30 à 60 signes pour le titre, de 80 à 160 pour la description : au-delà, la publication s'arrête |
| une adresse de page | `content/routes.ts`, puis le dossier de la page dans `app/[lang]/`, qui porte le même nom français, et ce nom dans son `page.tsx` | demande une personne qui développe. L'ancienne adresse cesse de répondre : dans la version avec serveur, ajouter une redirection dans `next.config.ts` ; GitHub Pages ne sait pas rediriger |

Un texte reste introuvable ? Dans GitHub, la touche `/` ouvre la recherche du dépôt : tapez trois ou quatre mots de la phrase, sans ponctuation ni apostrophe.

## Ajouter une personne à l'équipe

Dans `content/studio.ts`, remplacer le tableau vide :

```ts
export const equipe: Membre[] = [
  {
    nom: 'Prénom Nom',
    role: { fr: 'Direction artistique', en: 'Art direction' },
    bio: { fr: 'Une phrase vraie, au présent.', en: 'One true sentence, in the present tense.' },
    photo: '/img/equipe/prenom.webp', // facultatif, fichier à placer dans public/img/equipe/
  },
]
```

## Ajouter un projet

Cela demande une personne qui développe : la page d'un projet est un petit programme à elle seule.

1. Dans `content/projets.ts`, une entrée de plus. Un vrai projet porte `reel: true` ; sans cette ligne, il est annoncé comme un concept du studio.
2. Dans `components/projets/<nom>/`, sa page (`Etude.tsx`) et sa vignette animée (`Apercu.tsx`), à déclarer dans `components/projets/index.ts`.
3. Dans `app/[lang]/creations/<nom>/page.tsx`, une copie du fichier d'un autre projet avec le nouveau nom. Un projet a sa propre page pour que son code ne ralentisse pas les autres.
4. Son image de partage (1200 × 630) dans `public/img/projets/<nom>/partage.jpg`. Si elle montre une phrase, ajoutez `partage-en.jpg` et le nom du projet à la liste `partage` de `app/[lang]/creations/projet.tsx`.
5. Sa tour vue du ciel, pour la page Créations : `public/img/creations/<nom>.webp` (1040 × 1040) et `<nom>-e.webp` (560 × 560), que dessine `assets-src/margelles.py`. Dans `components/creations/carte.ts`, une place de plus sur chacun des deux plans (`places`), et de quel côté se pose son texte (`cotes`), juste avant la dernière : celle-ci est la place libre.
6. Son point de départ dans le configurateur, une ligne dans `departs` (`content/configurateur.ts`) : c'est de là que vient le prix affiché sur sa page.
7. Les phrases qui comptent les projets (« sept mondes inventés », « la dixième place ») : `content/creations.ts`, `content/accueil.ts`, `content/faq.ts` et `app/[lang]/creations/page.tsx`.

`npm test` nomme ce qui manque aux points 4, 5 et 6.

Ne citez une entreprise qu'avec son accord écrit.

## Changer un prix

Dans `content/tarifs.ts`, chaque prix est une fourchette `[bas, haut]` en euros. Exemple : `site: { … prix: [690, 1100], page: [110, 190] … }` veut dire de 690 à 1 100 € pour un site d'une page, et de 110 à 190 € par page en plus.

Pages, configurateur et PDF suivent tout seuls. Avant la mise en ligne, des contrôles vérifient que l'ensemble reste cohérent : par exemple, qu'une grande offre coûte plus cher qu'une petite. Si l'un d'eux échoue, l'ancien prix reste en ligne, et l'onglet « Actions » du dépôt dit lequel.

## Engagements à décider

Le site ne promet rien sur ces six points : il explique ce qui se décide et renvoie au devis. Dès qu'un point est décidé, remplacez les crochets et collez les deux phrases dans la réponse indiquée de `content/faq.ts` (`fr` et `en`), à la place de celle qui renvoie au devis. N'écrivez que ce que vous tiendrez, et reprenez la même phrase dans le modèle de devis.

**Propriété.** Réponse `proprietaire`, puis `propriete` dans `content/sites.ts`.
- « Une fois la facture payée, les textes, les images et le code faits pour vous sont à vous. Les polices, les photos achetées et les outils d’autres éditeurs gardent leur licence : le devis en donne la liste. »
- “Once the invoice is paid, the words, images and code made for you are yours. Typefaces, bought photos and other companies’ tools keep their own licence: the quote lists them.”

**Délai de réponse.** Réponse `interlocuteur`, puis `content/contact.ts`.
- « Nous répondons sous [2] jours ouvrés. »
- “We reply within [2] working days.”

**Interlocuteur.** Réponse `interlocuteur`, puis `equipe` dans `content/studio.ts`.
- « [Prénom] suit votre projet du premier message à la mise en ligne. En son absence, c’est [prénom]. »
- “[First name] follows your project from the first message to launch. When they are away, it is [first name].”

**Accessibilité visée.** Réponse `accessibilite`.
- « Nous visons le niveau [AA] des règles WCAG [2.2]. Nous vérifions au clavier, au lecteur d’écran et sur téléphone, et nous vous remettons la liste de ce qui reste à corriger. »
- “We aim for level [AA] of WCAG [2.2]. We check with a keyboard, a screen reader and a phone, and give you the list of what is left to fix.”

**Données et sous-traitance.** Réponses `donnees` et `ia-donnees`, puis la page Confidentialité (`content/legal.ts`). Faites relire le contrat par un juriste.
- « Votre site est hébergé chez [hébergeur], en [pays]. Quand nous touchons à des données personnelles pour vous, nous signons un contrat de sous-traitance, avec la liste de nos prestataires. »
- “Your site is hosted by [host], in [country]. When we handle personal data for you, we sign a data processing agreement, with the list of our suppliers.”

**Panne.** Réponse `panne`, puis `maintenance` dans `content/tarifs.ts`.
- « Avec la maintenance, nous commençons à réparer sous [4] heures ouvrées. Le week-end [n’est pas compris]. »
- “With maintenance, we start fixing within [4] working hours. Weekends [are not included].”

La phrase « Les noms, l'adresse et le numéro d'entreprise ne sont pas encore affichés ici » disparaît seule de la page Studio quand `raisonSociale` est remplie dans `content/studio.ts`.

## Refaire une image de la tour

Les images fixes de la tour remplacent la 3D sur les appareils qui ne l'affichent pas. Elles sont photographiées depuis le site lui-même. Après un changement de la scène, avec le site lancé dans une autre fenêtre, et le navigateur d'essai installé une fois pour toutes (`npx playwright install chromium`) :

```bash
node scripts/replis.mjs /automatisations automatisations
```

Les images de partage (celles qu'on voit quand on envoie un lien) :

```bash
node scripts/partage.mjs
```

Les modèles 3D viennent des scripts Blender de `assets-src/`. Ils ne servent que si vous changez la forme des objets. Les fichiers `.glb` de `public/models/` sont rangés déjà compressés, pour voyager légers chez n'importe quel hébergeur. Pour en ouvrir un dans un autre logiciel :

```bash
gunzip -c public/models/tour.glb > tour.glb
```

Pour en ranger un nouveau :

```bash
gzip -9 -n < nouveau.glb > public/models/tour.glb
```
