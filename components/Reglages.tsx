'use client'
import { optionsPrefs, ui } from '@/content/interface'
import { useIci } from '@/lib/contexte'
import { usePrefs } from '@/lib/prefs'
import { Icone } from './Icone'
import { surPlace } from './Vie'
import s from './Reglages.module.css'

/** Qualité d'image, lumière, mouvement et son. Enregistrés sur l'appareil, jamais transmis. */
export function Reglages() {
  const { lang } = useIci()
  const p = usePrefs()
  const choix = [['qualite', ui.qualite], ['heure', ui.lumiere], ['mouvement', ui.mouvement]] as const
  return (
    <form className={s.reglages} aria-label={ui.reglages[lang]}>
      {choix.map(([cle, nom]) => (
        <label key={cle}>
          <span>{nom[lang]}</span>
          <select value={p[cle]} onChange={({ currentTarget: c }) => surPlace(() => p.regler({ [cle]: c.value }), c.closest('dialog') ? undefined : c)}>
            {optionsPrefs[cle].map(o => <option key={o.v} value={o.v}>{o.l[lang]}</option>)}
          </select>
        </label>
      ))}
      <button type="button" onClick={() => p.regler({ son: !p.son })}><Icone nom={p.son ? 'son' : 'muet'} />{(p.son ? ui.sonOff : ui.sonOn)[lang]}</button>
    </form>
  )
}
