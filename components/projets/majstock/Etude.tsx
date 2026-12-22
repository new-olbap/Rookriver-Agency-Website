import { ui } from '@/content/interface'
import type { Lang } from '@/lib/i18n'
import { Arrivage } from './Arrivage'
import { Carton, CodeBarres, Piece } from './Carton'
import { Depart } from './Depart'
import { Douane } from './Douane'
import { Ecran } from './Ecran'
import { poser } from './iso'
import { boutique } from './moteur'
import { epaules, lisible, pochoir } from './police'
import { Quai } from './Quai'
import s from './Etude.module.css'

const ABSENTS = ['MN-2207', 'CAR-01', 'SAV-02', 'AFF-03']
/** Tranche de carton ondulé : deux papiers, une vague. */
const Tranche = ({ bas = false }) => <svg className={`${s.tranche} ${bas ? s.bas : ''}`} aria-hidden="true"><defs><pattern id={bas ? 'onde-b' : 'onde-h'} width="22" height="18" patternUnits="userSpaceOnUse"><path d="M0 1.5h22M0 16.5h22" strokeWidth="3" /><path d="M0 14C5.5 14 5.5 4 11 4s5.5 10 11 10" strokeWidth="2" /></pattern></defs><rect width="100%" height="18" fill={`url(#${bas ? 'onde-b' : 'onde-h'})`} /></svg>

export default function Etude({ lang }: { lang: Lang }) {
  const fr = lang === 'fr'
  return <div className={`${pochoir.variable} ${epaules.variable} ${lisible.variable} ${s.monde}`}>
    <section data-theme="chaux" className={`${s.kraft} ${s.entree}`}>
      <h1 className={s.nom} style={{ viewTransitionName: 'projet' }}><span>MAJ</span><span>STOCK</span></h1>
      <Quai lang={lang} className={s.quaiEntree} />
      <div className={s.bordereau}>
        <p className={s.reel}>{ui.marqueReel[lang]}</p>
        <p>{fr ? 'Le fichier du fournisseur d’un côté, la boutique Shopify de l’autre. Entre les deux, un contrôle.' : 'The supplier’s file on one side, the Shopify shop on the other. In between, an inspection.'}</p>
        <CodeBarres texte="MAJSTOCK" />
      </div>
    </section>

    <section data-theme="chaux" className={s.blanc}>
      <Tranche />
      <div className={s.duo}>
        <h2>{fr ? 'Le lundi, un fichier arrive par mail. Il n’est jamais propre.' : 'On Monday, a file lands in the inbox. It is never clean.'}</h2>
        <div className={s.colonne}>
          <p>{fr ? 'Un fournisseur envoie son stock dans Excel, à sa façon. La boutique, elle, attend un nombre entier par article, dans ses colonnes à elle. Entre les deux, quelqu’un recopie.' : 'A supplier sends stock figures in Excel, in their own way. The shop expects one whole number per item, in its own columns. In between, somebody retypes it all.'}</p>
          <p>{fr ? 'La question n’était pas « comment lire ce fichier », mais « que faire des lignes dont on n’est pas sûr ». Une erreur ici, et la boutique vend ce qu’elle n’a pas.' : 'The question was not “how do we read this file” but “what do we do with the rows we are not sure about”. One mistake here and the shop sells what it does not have.'}</p>
        </div>
      </div>
      <Arrivage lang={lang} />
    </section>

    <section data-theme="chaux" className={s.kraft} id="douane"><Tranche /><Douane lang={lang} /></section>

    <section data-theme="nuit" className={s.vert}>
      <Tranche />
      <div className={s.absents}>
        <div className={s.dire}>
          <h2>{fr ? 'Absent du fichier ne veut pas dire zéro' : 'Missing from the file does not mean zero'}</h2>
          <p>{fr ? 'Quatre articles de la boutique manquent dans l’envoi. Oubliés, arrêtés, vendus par un autre fournisseur ? L’outil ne peut pas le savoir. Il les signale, et ne touche jamais à leur stock.' : 'Four of the shop’s items are missing from the delivery. Forgotten, discontinued, bought from someone else? The tool cannot know. It points them out and never touches their stock.'}</p>
          <p>{fr ? 'Dans le dépôt, leur étagère reste donc en place. Personne ne tamponne ces cartons.' : 'So in the depot their shelf stays put. Nobody stamps those boxes.'}</p>
        </div>
        <div className={s.rayon} role="img" aria-label={fr ? 'Une étagère avec quatre cartons intacts : miroir 5, carnet 12, savon 30, affiche 6' : 'A shelf with four untouched boxes: mirror 5, notebook 12, soap 30, poster 6'}>
          <span className={`par ${s.zero}`} aria-hidden="true">0</span>
          <div className={s.origineRayon}>
            <Piece nom="travee" />
            {ABSENTS.slice(0, 2).map((k, i) => <span key={k} className={s.pose} style={{ transform: poser([.06 + i * 1.08, .06, .13]), zIndex: 3 - i }}><Carton i={12 + i * 3} stock={boutique.find(b => b.sku === k)!} lang={lang} /></span>)}
            <Piece nom="travee-devant" z={4} />
            {ABSENTS.slice(2).map((k, i) => <span key={k} className={s.pose} style={{ transform: poser([.06 + i * 1.08, .06, 1.17]), zIndex: 6 - i }}><Carton i={16 + i} stock={boutique.find(b => b.sku === k)!} lang={lang} /></span>)}
          </div>
        </div>
      </div>
    </section>

    <section data-theme="chaux" className={s.blanc}>
      <Tranche />
      <div className={s.duo}>
        <h2>{fr ? 'L’écran réel, sans carton' : 'The real screen, without the boxes'}</h2>
        <div className={s.colonne}>
          <p>{fr ? 'L’outil n’a ni tapis ni tampon : une page blanche, deux fichiers à déposer, un tableau à cocher. Voici un extrait de son écran, reconstruit dans cette page sans le panneau des réglages. Il est branché sur la douane plus haut : décochez une ligne, le carton part de côté.' : 'The tool has no belt and no stamp: a white page, two files to drop, a table to tick. Here is an extract of its screen, rebuilt in this page without the settings panel. It is wired to the depot above: untick a row and the box is set aside.'}</p>
          <p>{fr ? 'Sur téléphone, les deux dépôts s’empilent, les compteurs passent par deux et le tableau glisse sous le pouce.' : 'On a phone, the two drop zones stack, the counters pair up and the table slides under your thumb.'}{!fr && ' The real tool is in French; its labels are translated here.'}</p>
        </div>
      </div>
      <div className={s.ecrans}>
        <div className={s.bureau} data-lenis-prevent=""><Ecran lang={lang} id="bureau" /></div>
        <div className={s.mobile} data-lenis-prevent=""><Ecran lang={lang} id="mobile" /></div>
      </div>
    </section>

    <section data-theme="chaux" className={s.kraft}>
      <Tranche />
      <div className={s.choix}>
        <h2>{fr ? 'Pourquoi des cartons' : 'Why boxes'}</h2>
        <div className={s.idee}><p>{fr ? 'Une ligne de tableau ne dit pas ce qu’elle devient. Un carton, si : il entre, il est accepté, écarté ou renvoyé. Tout le monde a déjà lu une étiquette de colis.' : 'A row in a table does not say what becomes of it. A box does: it comes in and is accepted, set aside or sent back. Everyone has read a parcel label before.'}</p></div>
        <figure className={s.lettres}><span aria-hidden="true">0318<i>OBI</i></span><figcaption>{fr ? 'Le texte est en Atkinson Hyperlegible, dessinée pour les personnes malvoyantes. Son zéro est barré : dans MN-8206-RO, on ne confond pas le chiffre et la lettre.' : 'Text is set in Atkinson Hyperlegible, drawn for readers with low vision. Its zero is slashed: in MN-8206-RO, you cannot mistake the digit for the letter.'}</figcaption></figure>
        <figure className={s.pochoirs}><span aria-hidden="true">STOCK</span><figcaption>{fr ? 'Le marquage est en Big Shoulders Stencil. Les ponts du pochoir viennent des plaques de métal qui servent à peindre les caisses. Les titres gardent la même famille, sans les ponts : on marque avec l’une, on titre avec l’autre.' : 'Markings are in Big Shoulders Stencil. Its bridges come from the metal plates used to paint crates. Headings keep the same family without the bridges: one marks, the other announces.'}</figcaption></figure>
        <figure className={s.encres}><span aria-hidden="true"><i /><i /><i /><i /></span><figcaption>{fr ? 'Le kraft pour les cartons, le noir pour l’encre, le vert « en stock » de l’outil réel pour ce qui passe. Le rouge ne sort que pour arrêter une ligne.' : 'Kraft for the boxes, black for the ink, the real tool’s “in stock” green for what goes through. Red comes out only to stop a row.'}</figcaption></figure>
        <figure className={s.gestes}><span aria-hidden="true"><Quai lang={lang} className={s.petit} /></span><figcaption>{fr ? 'Le tapis avance à vitesse constante, comme une machine. Le tampon tombe d’un coup. Rien ne flotte, rien ne rebondit.' : 'The belt moves at constant speed, like a machine. The stamp drops in one blow. Nothing floats, nothing bounces.'}</figcaption></figure>
      </div>
    </section>

    <section data-theme="nuit" className={s.noir}>
      <Tranche />
      <h2>{fr ? 'Sous le capot' : 'Under the hood'}</h2>
      <div className={s.capot}>
        <div>
          <h3>{fr ? 'L’outil réel' : 'The real tool'}</h3>
          <ul>
            <li>{fr ? 'Un prototype en Python, puis l’outil web en TypeScript. Les deux rendent le même fichier, octet pour octet.' : 'A prototype in Python, then the web tool in TypeScript. Both produce the same file, byte for byte.'}</li>
            <li>{fr ? '36 tests automatiques : 17 pour l’un, 19 pour l’autre.' : '36 automated tests: 17 for one, 19 for the other.'}</li>
            <li>{fr ? 'L’import a été vérifié sur une vraie boutique Shopify.' : 'The import was checked on a real Shopify shop.'}</li>
            <li>{fr ? 'Tout se passe dans le navigateur. Aucun fichier n’est envoyé, rien ne s’installe sur la boutique, aucun accès au compte n’est demandé.' : 'Everything happens in the browser. No file is sent, nothing is installed on the shop, no account access is requested.'}</li>
            <li>{fr ? 'Si le stock a bougé depuis l’export, Shopify refuse la ligne au lieu de l’écraser.' : 'If stock has moved since the export, Shopify refuses the row instead of overwriting it.'}</li>
          </ul>
        </div>
        <div>
          <h3>{fr ? 'Cette page' : 'This page'}</h3>
          <ul>
            <li>{fr ? 'Les objets sont modélisés dans Blender et rendus une fois, sans perspective. Dans une vue sans perspective, un carton a la même image partout : il suffit de la déplacer.' : 'The objects are modelled in Blender and rendered once, without perspective. In a view without perspective a box looks the same everywhere, so moving the picture is enough.'}</li>
            <li>{fr ? 'Les étiquettes sont du texte, couché sur le carton par une matrice. C’est pour cela qu’on peut écrire dessus et qu’elles restent nettes.' : 'The labels are text, laid onto the box with a matrix. That is why you can write on them and why they stay sharp.'}</li>
            <li>{fr ? 'Les codes-barres sont de vrais Code 128, recalculés à chaque frappe, somme de contrôle comprise.' : 'The barcodes are real Code 128, recalculated at every keystroke, checksum included.'}</li>
            <li>{fr ? 'Aucune 3D en temps réel, aucune bibliothèque ajoutée. Images et polices propres à cette page : 485 ko en tout, mesurés sur le disque, les mêmes sur ordinateur et sur téléphone.' : 'No real-time 3D, no added library. Images and fonts specific to this page: 485 KB in total, measured on disk, the same on desktop and phone.'}</li>
            <li>{fr ? 'Six tests vérifient que la démonstration rend le même résultat que l’outil sur le fichier d’exemple.' : 'Six tests check that the demonstration gives the same result as the tool on the sample file.'}</li>
          </ul>
        </div>
      </div>
    </section>

    <section data-theme="chaux" className={`${s.kraft} ${s.depart}`}>
      <Tranche />
      <h2>{fr ? 'Votre fichier est prêt' : 'Your file is ready'}</h2>
      <p>{fr ? 'Il contient les lignes que vous avez gardées, et elles seules. Il reste à l’importer dans Shopify. Ce fichier vient de l’exemple : ne l’importez pas dans une vraie boutique.' : 'It holds the rows you kept, and only those. All that remains is to import it into Shopify. This one comes from the sample: do not import it into a real shop.'}</p>
      <Depart lang={lang} />
      <p className={s.mention}>{fr ? 'Shopify est une marque de Shopify Inc. MajStock est un outil indépendant.' : 'Shopify is a trademark of Shopify Inc. MajStock is an independent tool.'}</p>
    </section>
  </div>
}
