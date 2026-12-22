import type { L } from '@/lib/i18n'

/** Dossier d'exemple de la démonstration : un atelier de vélos imaginaire. L'assistant ne connaît que ces pages. */
export const commerce = { nom: 'L’Atelier du Pont', genre: { fr: 'réparation et location de vélos', en: 'bicycle repair and hire' }, note: { fr: 'Commerce fictif, créé pour la démonstration.', en: 'Fictional shop, made up for this demo.' } }
export type Piece = { id: string; titre: L; phrases: L[] }
export const dossier: Piece[] = [
  { id: 'horaires', titre: { fr: 'Horaires et accès', en: 'Opening hours and access' }, phrases: [
    { fr: 'L’atelier est ouvert du mardi au samedi, de 9 h à 12 h 30 et de 14 h à 18 h 30.', en: 'The workshop is open Tuesday to Saturday, 9 am to 12:30 pm and 2 pm to 6:30 pm.' },
    { fr: 'Il est fermé le dimanche, le lundi et les jours fériés.', en: 'It is closed on Sundays, Mondays and public holidays.' },
    { fr: 'On entre par la cour, au 12 quai du Pont ; un anneau permet d’attacher son vélo devant la porte.', en: 'Come in through the courtyard, 12 quai du Pont; there is a ring to lock your bike by the door.' },
    { fr: 'Le parking le plus proche est celui des Halles, à trois minutes à pied.', en: 'The nearest car park is Les Halles, a three-minute walk away.' },
  ] },
  { id: 'tarifs', titre: { fr: 'Tarifs de l’atelier', en: 'Workshop prices' }, phrases: [
    { fr: 'La révision simple coûte 45 € : freins, vitesses, pression et graissage.', en: 'A basic service costs €45: brakes, gears, tyre pressure and lubrication.' },
    { fr: 'La révision complète coûte 95 € et comprend le démontage des roues et de la transmission.', en: 'A full service costs €95 and includes taking apart the wheels and drivetrain.' },
    { fr: 'Une crevaison est réparée pour 14 €, chambre à air comprise.', en: 'A puncture is repaired for €14, inner tube included.' },
    { fr: 'Le devis est gratuit et valable un mois.', en: 'Quotes are free and valid for one month.' },
  ] },
  { id: 'conditions', titre: { fr: 'Conditions de réparation', en: 'Repair terms' }, phrases: [
    { fr: 'Une révision simple est prête en 48 heures, une révision complète en cinq jours ouvrés.', en: 'A basic service is ready within 48 hours, a full service within five working days.' },
    { fr: 'Nous appelons toujours avant de changer une pièce qui dépasse 20 €.', en: 'We always call before replacing any part over €20.' },
    { fr: 'Les réparations sont garanties trois mois, sauf l’usure normale des pneus et des patins.', en: 'Repairs are guaranteed for three months, except normal wear on tyres and brake pads.' },
    { fr: 'Un vélo réparé est gardé gratuitement pendant quinze jours ; ensuite, le gardiennage coûte 2 € par jour.', en: 'A repaired bike is kept free of charge for fifteen days; after that, storage costs €2 per day.' },
  ] },
  { id: 'electrique', titre: { fr: 'Vélos électriques', en: 'Electric bikes' }, phrases: [
    { fr: 'Nous réparons les vélos électriques équipés de moteurs dans le moyeu et dans le pédalier.', en: 'We repair electric bikes with hub motors and mid-drive motors.' },
    { fr: 'Le diagnostic de la batterie coûte 25 €, déduits si la réparation est faite chez nous.', en: 'A battery check costs €25, deducted if the repair is done with us.' },
    { fr: 'Nous ne réparons pas les batteries ouvertes ou gonflées : elles partent en filière de recyclage.', en: 'We do not repair opened or swollen batteries: they are sent for recycling.' },
  ] },
  { id: 'location', titre: { fr: 'Location', en: 'Hire' }, phrases: [
    { fr: 'Un vélo de ville se loue 15 € la journée et 60 € la semaine, casque et antivol compris.', en: 'A city bike can be hired for €15 a day or €60 a week, helmet and lock included.' },
    { fr: 'Un vélo électrique se loue 35 € la journée.', en: 'An electric bike can be hired for €35 a day.' },
    { fr: 'Une caution de 300 € est demandée, par empreinte bancaire, sans débit.', en: 'A €300 deposit is held on your card, without being charged.' },
    { fr: 'Les réservations de groupe, à partir de six vélos, se font une semaine à l’avance.', en: 'Group bookings, from six bikes, must be made a week in advance.' },
  ] },
]
