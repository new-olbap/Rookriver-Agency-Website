import { questions, sansBudget } from '@/content/contact'
import { erreur, reponses, sujets } from '@/lib/contact'
import type { Lang } from '@/lib/i18n'
import { nomChamp, type Fautes, type Valeurs } from './lettre'
import s from './Conversation.module.css'

const ordre = ['nom', 'courriel', 'sujet', 'entreprise', 'description', 'budget', 'date', 'reponse', 'telephone'] as const
/** Tous les champs d'un coup. Avec `poser`, ils suivent la lettre ; sans, c'est le navigateur seul qui s'en occupe (aucun JavaScript). */
export function Champs({ v, lang, fautes, poser, id = 'tout' }: { v: Valeurs; lang: Lang; fautes: Fautes; poser?: (c: keyof Valeurs, x: string) => void; id?: string }) {
  return ordre.map(c => {
    const f = fautes[c], ref = `${id}-${c}`, large = c === 'description'
    const props = { id: ref, name: c, className: s.saisie, 'aria-invalid': !!f || undefined, 'aria-describedby': f ? `${ref}-f` : undefined, required: ['nom', 'courriel', 'sujet', 'description'].includes(c), ...(poser ? { value: v[c], onChange: (e: { target: { value: string } }) => poser(c, e.target.value) } : { defaultValue: v[c] }) }
    return (
      <div key={c} className={large ? s.large : undefined}>
        <label htmlFor={ref}>{nomChamp(c === 'telephone' ? 'telephoneSi' : c, lang)}</label>
        {c === 'sujet' ? <select {...props}><option value="">{lang === 'fr' ? 'Choisir' : 'Choose'}</option>{Object.entries(sujets).map(([k, l]) => <option key={k} value={k}>{l[lang]}</option>)}</select>
          : c === 'reponse' ? <select {...props}><option value="">{lang === 'fr' ? 'Peu importe' : 'Either is fine'}</option>{Object.entries(reponses).map(([k, l]) => <option key={k} value={k}>{l[lang]}</option>)}</select>
          : large ? <textarea {...props} rows={6} maxLength={6000} />
          : <input {...props} type={c === 'courriel' ? 'email' : c === 'telephone' ? 'tel' : c === 'date' ? 'date' : 'text'} autoComplete={{ nom: 'name', courriel: 'email', entreprise: 'organization', telephone: 'tel' }[c as 'nom']} placeholder={c === 'budget' ? sansBudget[lang] : undefined} />}
        {f ? <p id={`${ref}-f`} className={s.faute}>{erreur(f, lang)}</p> : c === 'nom' && <p className="petit">{questions.nom.aide[lang]}</p>}
      </div>
    )
  })
}
