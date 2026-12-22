import s from './velocity.module.css'

const D = '/img/projets/velocity/'
/** La voiture sans 3D : un rendu de notre modèle en laque blanche, teinté par deux aplats découpés à la forme de la tôle. Le bord de la seconde couche suit --v. Sert à la vignette, au repli et aux extraits. */
export function Profil({ className = '', debout, eager }: { className?: string; debout?: boolean; eager?: boolean }) {
  const [n, w, h] = debout ? ['debout', 1080, 720] : ['profil', 1600, 330], charge = eager ? 'eager' : 'lazy'
  const roue = <img src={`${D}roue.webp`} width={200} height={200} alt="" loading={charge} />
  return (
    <span className={`${debout ? s.debout : s.profil} ${className}`} aria-hidden="true">
      <img src={`${D}${n}.webp`} width={w} height={h} alt="" loading={charge} />
      <i className={s.couche} /><i className={`${s.couche} ${s.poussee}`} />
      {!debout && <><b className={s.roueAr}>{roue}</b><b className={s.roueAv}>{roue}</b></>}
    </span>
  )
}
