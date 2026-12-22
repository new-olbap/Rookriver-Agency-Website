import type { L } from '@/lib/i18n'
import type { Mode, Objet } from './journee'

export const objets: { id: Objet; nom: L; /** ce que l'objet fait, avant et après */ dit: Record<Mode, L> }[] = [
  { id: 'demande', nom: { fr: 'La demande', en: 'The request' }, dit: {
    avant: { fr: 'Inès l’écrit devant Camille. Jusque-là, tout va bien : ces mots sont neufs.', en: 'Inès writes it in front of Camille. So far so good: these words are new.' },
    apres: { fr: 'Inès l’écrit devant Camille. C’est la seule écriture de la journée.', en: 'Inès writes it in front of Camille. It is the only writing of the day.' } } },
  { id: 'devis', nom: { fr: 'Le devis', en: 'The quote' }, dit: {
    avant: { fr: 'Paule retape la feuille. Il descend l’escalier, passe au téléphone, puis finit sur l’ardoise.', en: 'Paule retypes the sheet. It goes down the stairs, over the phone, then onto the slate.' },
    apres: { fr: 'Il se remplit avec la demande. Paule le relit et ouvre : il part chez Camille et à l’atelier.', en: 'It fills itself in from the request. Paule reads it and opens the valve: off it goes to Camille and the workshop.' } } },
  { id: 'commande', nom: { fr: 'La commande', en: 'The order' }, dit: {
    avant: { fr: 'Sami note la pièce sur un bout de papier, monte l’escalier, et Paule retape la référence.', en: 'Sami jots the part on a scrap, climbs the stairs, and Paule retypes the number.' },
    apres: { fr: 'Le devis connaît déjà la pièce. Sami vérifie la longueur et ouvre.', en: 'The quote already knows the part. Sami checks the length and opens the valve.' } } },
  { id: 'rappel', nom: { fr: 'Le rappel', en: 'The reminder' }, dit: {
    avant: { fr: 'Un pense-bête, un numéro recopié, deux appels.', en: 'A sticky note, a number copied out, two calls.' },
    apres: { fr: 'Sami ouvre quand le vélo est prêt. Camille reçoit un message.', en: 'Sami opens the valve when the bike is ready. Camille gets a message.' } } },
  { id: 'facture', nom: { fr: 'La facture', en: 'The invoice' }, dit: {
    avant: { fr: 'Le devis, retapé une dernière fois. Une copie remonte au bureau pour être rangée.', en: 'The quote, retyped one last time. A copy goes back upstairs to be filed.' },
    apres: { fr: 'Le devis, devenu facture. Paule la relit, l’envoie, et elle se range.', en: 'The quote, turned into an invoice. Paule reads it, sends it, and it files itself.' } } },
]

export const tx = {
  fr: {
    avant: 'Avant', apres: 'Après', interrupteur: 'Voir la journée après', tourner: 'Basculer', lireObjet: 'Lire',
    circule: { avant: 'Les papiers', apres: 'Ce que l’eau porte' },
    lire: 'Lire la journée', pause: 'Mettre en pause', curseur: 'Heure de la journée', recopie: 'Temps passé à recopier', relecture: 'Temps passé à relire',
    pourVelos: (n: number) => `exemple, pour ${n} vélo${n > 1 ? 's' : ''}`,
  },
  en: {
    avant: 'Before', apres: 'After', interrupteur: 'See the day after', tourner: 'Switch', lireObjet: 'Read',
    circule: { avant: 'The papers', apres: 'What the water carries' },
    lire: 'Play the day', pause: 'Pause', curseur: 'Time of day', recopie: 'Time spent copying', relecture: 'Time spent checking',
    pourVelos: (n: number) => `example, for ${n} bike${n > 1 ? 's' : ''}`,
  },
}
