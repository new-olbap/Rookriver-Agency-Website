'use client'
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { optionsPrefs, ui } from '@/content/interface'
import { href, nomsRoutes, type Route } from '@/content/routes'
import { faq } from '@/content/faq'
import { projets } from '@/content/projets'
import { studio } from '@/content/studio'
import { useIci } from '@/lib/contexte'
import { dejaLa, useAller, type Passage } from '@/lib/navigation'
import { usePrefs } from '@/lib/prefs'
import { deux, type L } from '@/lib/i18n'
import { Icone, type NomIcone } from './Icone'
import { demonter } from './Demontage'
import { chercher } from './faq/lire'
import { couler } from './Fonderie'
import { defilerVers, figer, surPlace } from './Vie'
import s from './Commandes.module.css'

/** `secret` : n'apparaît que si on la cherche */
type Commande = { nom: string; mots: string; icone: NomIcone; faire: () => void; secret?: boolean }
const simple = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Mots que les gens tapent vraiment, page par page. */
const alias: Partial<Record<Route, string>> = {
  accueil: 'debut index start', creations: 'projets exemples realisations portfolio projects examples', studio: 'equipe agence qui methode team agency about who', faq: 'questions aide delai help', confidentialite: 'donnees cookies rgpd gdpr data',
  sites: 'creation creer site vitrine boutique e-commerce refonte landing web design', ia: 'chatbot assistant ia agent claude ai support', automatisations: 'n8n robot tache facture relance workflow automation',
  particuliers: 'cv portfolio mariage etudiant blog wedding student resume', professionnels: 'restaurant hotel artisan medecin immobilier commerce coach startup business',
  tarifs: 'prix cout combien offre abonnement price cost', configurateur: 'devis estimation budget quote estimate', contact: 'message mail rendez-vous telephone email appointment',
  labo: 'jeu experience 3d shader play experiment', identite: 'logo police couleur charte brand font', coulisses: 'technique performance accessibilite accessibility code',
}

export default function Commandes({ fermer }: { fermer: () => void }) {
  const { lang, route, slug } = useIci()
  const passer = useAller(), regler = usePrefs(p => p.regler), id = useId()
  const dlg = useRef<HTMLDialogElement>(null), [q, setQ] = useState(''), [i, setI] = useState(0)
  // déjà sur la page : on remonte, il n'y a pas de passage à attendre
  const aller = (url: string, passage?: Passage) => dejaLa(url) ? defilerVers(0) : passer(url, passage)
  const t = (l: L) => l[lang]

  const toutes = useMemo<Commande[]>(() => {
    const autre = lang === 'fr' ? 'en' : 'fr'
    return [
      ...(Object.keys(nomsRoutes) as Route[]).map(r => ({ nom: t(nomsRoutes[r]), mots: alias[r] ?? '', icone: 'droite' as const, faire: () => aller(href(lang, r)) })),
      ...projets.map(p => ({ nom: `${p.nom}, ${t(p.genre)}`, mots: `projet project ${p.reel ? 'reel real' : 'concept'}`, icone: 'image' as const, faire: () => aller(href(lang, 'creations', p.slug), 'projet') })),
      { nom: t(ui.autreLangue), mots: 'langue language english francais', icone: 'message', faire: () => aller(href(autre, route ?? 'accueil', slug)) },
      { nom: lang === 'fr' ? 'Son : activer ou couper' : 'Sound: on or off', mots: 'musique audio muet mute', icone: 'son', faire: () => regler({ son: !usePrefs.getState().son }) },
      ...optionsPrefs.heure.map(o => ({ nom: t(ui.lumiere) + deux(lang) + t(o.l), mots: 'heure theme sombre clair dark light', icone: (o.v === 'nuit' ? 'nuit' : 'jour') as NomIcone, faire: () => regler({ heure: o.v }) })),
      ...optionsPrefs.qualite.map(o => ({ nom: t(ui.qualite) + deux(lang) + t(o.l), mots: 'performance graphisme 3d quality', icone: 'reglages' as const, faire: () => surPlace(() => regler({ qualite: o.v })) })),
      { nom: lang === 'fr' ? 'Démonter cette page' : 'Take this page apart', mots: 'coulisses eclater 3d teardown inspect', icone: 'deplacer', faire: demonter },
      ...(usePrefs.getState().webgl ? [{ nom: lang === 'fr' ? 'Couler du cuivre sur cette page' : 'Pour copper over this page', mots: 'dessiner verser metal creatif secret draw melt creative', icone: 'image' as const, faire: couler, secret: true }] : []),
      ...(studio.courriel ? [{ nom: lang === 'fr' ? 'Copier notre adresse e-mail' : 'Copy our email address', mots: 'mail contact', icone: 'copier' as const, faire: () => { navigator.clipboard.writeText(studio.courriel) } }] : []),
    ]
  }, [lang, route, slug]) // eslint-disable-line

  // les questions de la FAQ arrivent après les pages, dès qu'un vrai mot est tapé
  const vues = useMemo(() => {
    const m = simple(q).split(/\s+/).filter(Boolean), long = m.some(x => x.length > 3), page = href(lang, 'faq')
    return [...toutes.filter(c => (!c.secret || long) && m.every(x => simple(c.nom + ' ' + c.mots).includes(x))),
      ...(long ? chercher(faq.niveaux.flatMap(n => n.questions), q, lang).slice(0, 4).map(x => ({ nom: t(x.q), mots: '', icone: 'message' as const, faire: () => { if (dejaLa(page)) location.hash = x.id; else passer(`${page}#${x.id}`) } })) : [])]
  }, [q, toutes]) // eslint-disable-line
  // avant le retrait du DOM : seul un dialogue encore en place rend le focus à l'élément d'avant
  useLayoutEffect(() => { const d = dlg.current!; d.showModal(); figer(true); return () => { d.close(); figer(false) } }, [])
  useEffect(() => setI(0), [q])
  useEffect(() => { document.getElementById(`${id}${i}`)?.scrollIntoView({ block: 'nearest' }) }, [i, id])
  const lancer = (c?: Commande) => { if (!c) return; fermer(); setTimeout(c.faire) } // une fois fermée : tant qu'elle est ouverte, la page ne défile pas

  return (
    <dialog ref={dlg} className={s.cmd} data-theme="chaux" aria-label={t(ui.chercher)} onCancel={fermer} onClick={e => e.target === dlg.current && fermer()} data-lenis-prevent>
      <div className={s.champ}>
        <Icone nom="loupe" />
        <input autoFocus value={q} placeholder={t(ui.chercher)} aria-label={t(ui.chercher)} role="combobox" aria-expanded="true" aria-controls={id} aria-activedescendant={vues[i] ? `${id}${i}` : undefined}
          onChange={e => setQ(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setI((i + 1) % Math.max(1, vues.length)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setI((i - 1 + vues.length) % Math.max(1, vues.length)) }
            if (e.key === 'Enter') { e.preventDefault(); lancer(vues[i]) }
          }} />
        <button onClick={fermer} aria-label={t(ui.fermer)}><Icone nom="fermer" /></button>
      </div>
      <ul id={id} role="listbox" aria-label={t(ui.chercher)} className={s.liste}>
        {vues.map((c, k) => <li key={c.nom} id={`${id}${k}`} role="option" aria-selected={k === i} onPointerMove={() => setI(k)} onClick={() => lancer(c)}><Icone nom={c.icone} /><span>{c.nom}</span></li>)}
      </ul>
      <p className={s.rien} role="status">{!vues.length && t(ui.rienTrouve)}</p>
    </dialog>
  )
}
