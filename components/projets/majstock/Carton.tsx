import type { CSSProperties, ReactNode } from 'react'
import type { Lang } from '@/lib/i18n'
import { CADRES, ecran, FACE, gabarit, poser, SOL, type Objet, type V3 } from './iso'
import { code128, propre, type Ligne, type Sort } from './moteur'
import { alertes, natures } from './phrases'
import s from './Carton.module.css'

/** Un objet rendu par Blender, posé à sa place dans le dépôt. */
export function Piece({ nom, en, z, className = '' }: { nom: Objet; en?: V3; z?: number; className?: string }) {
  const [g, d, b, h] = CADRES[nom], l = d - g, H = h - b
  // eslint-disable-next-line @next/next/no-img-element -- images déjà en WebP, tailles exprimées en unités du dépôt
  return <img className={`${s.piece} ${className}`} src={`/img/projets/majstock/${nom}.webp`} alt="" draggable={false} width={Math.round(l * 100)} height={Math.round(H * 100)}
    style={{ left: `${g}em`, top: `${-h}em`, width: `${l + (nom === 'tapis' || nom === 'rouleaux' ? .012 : 0)}em`, height: `${H}em`, transform: en && poser(en), zIndex: z }} />
}
/** Ce qui est peint sur une face verticale (coin haut gauche en `en`) ou au sol. */
export function Peint({ en, sol, z, children, className = '' }: { en: V3; sol?: boolean; z?: number; children: ReactNode; className?: string }) {
  const [x, y] = ecran(en)
  return <span className={s.peint} style={{ left: `${x}em`, top: `${y}em`, transform: sol ? SOL : FACE, zIndex: z }}><span className={className}>{children}</span></span>
}
export function CodeBarres({ texte, className = '' }: { texte: string; className?: string }) {
  const { d, l } = code128(texte)
  return <svg className={`${s.barres} ${className}`} viewBox={`-10 0 ${l + 20} 1`} preserveAspectRatio="none" aria-hidden="true"><path d={d} /></svg>
}
const Fleche = () => <svg viewBox="0 0 20 12" className={s.fleche} aria-hidden="true"><path d="M0 4.4h12V0l8 6-8 6V7.6H0z" /></svg>

/** Le tampon porte la décision, avec les vrais chiffres. */
export function Tampon({ sort, lang, refusee = false }: { sort: Sort; lang: Lang; refusee?: boolean }) {
  const fr = lang === 'fr'
  if (sort.route === 'boutique' && !refusee) return <span className={s.tampon} data-encre="vert">
    <b>{sort.c.actuel}<Fleche />{sort.c.nouveau}</b>
    {(sort.c.nature || sort.c.alerte) && <small>{natures[lang][sort.c.nature] || alertes[lang][sort.c.alerte]}</small>}
  </span>
  const t = refusee || sort.route === 'cote' ? (fr ? 'Mis de côté' : 'Set aside') : sort.route === 'inconnu' ? (fr ? 'Inconnu' : 'Unknown') : (fr ? 'Inchangé' : 'Unchanged')
  return <span className={s.tampon} data-encre={refusee || sort.route === 'cote' ? 'rouge' : 'noir'}><b>{t}</b></span>
}

/** Carton fermé : l'image vient de Blender, l'étiquette et le tampon sont du texte. */
export function Carton({ i, ligne, stock, sort, refusee, lang }: { i: number; ligne?: Ligne; stock?: { sku: string; stock: string }; sort?: Sort; refusee?: boolean; lang: Lang }) {
  const [image, h] = gabarit(i), ref = ligne ? propre(ligne.ref) : stock!.sku, qte = ligne ? ligne.qte.trim() : stock!.stock
  return <>
    <Piece nom={image} />
    <span className={s.face} data-bas={h < .6 || undefined} style={{ top: `${-h * .88295}em`, height: `${h}em`, transform: FACE, '--e': `${h * .47}em` } as CSSProperties} aria-hidden="true">
      <span className={s.etiquette}>
        <span className={s.ref}>{ref || '?'}</span>
        <span className={s.qte} data-long={qte.length > 5 || undefined}>{qte || '?'}</span>
        <CodeBarres texte={ref} />
      </span>
      {sort && <Tampon sort={sort} lang={lang} refusee={refusee} />}
    </span>
  </>
}
