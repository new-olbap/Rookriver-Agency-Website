'use client'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { optionsPrefs, ui } from '@/content/interface'
import { href, nomsRoutes, type Route } from '@/content/routes'
import { projets } from '@/content/projets'
import { studio } from '@/content/studio'
import { useIci } from '@/lib/contexte'
import { useAller } from '@/lib/navigation'
import { usePrefs } from '@/lib/prefs'
import type { L } from '@/lib/i18n'
import { Icone, type NomIcone } from './Icone'
import { demonter } from './Demontage'
import { figer } from './Vie'
import s from './Commandes.module.css'

type Commande = { nom: string; mots: string; icone: NomIcone; faire: () => void }
const simple = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** Mots que les gens tapent vraiment, page par page. */
const alias: Partial<Record<Route, string>> = {
  sites: 'site vitrine boutique e-commerce refonte landing web design', ia: 'chatbot assistant ia agent claude ai support', automatisations: 'n8n robot tache facture relance workflow automation',
  particuliers: 'cv portfolio mariage etudiant blog wedding student resume', professionnels: 'restaurant hotel artisan medecin immobilier commerce coach startup business',
  tarifs: 'prix cout combien offre abonnement price cost', configurateur: 'devis estimation budget quote estimate', contact: 'message mail rendez-vous telephone email appointment',
  labo: 'jeu experience 3d shader play experiment', identite: 'logo police couleur charte brand font', coulisses: 'technique performance accessibilite code',
}

export default function Commandes({ fermer }: { fermer: () => void }) {
  const { lang, route, slug } = useIci()
  const aller = useAller(), regler = usePrefs(p => p.regler), id = useId()
  const dlg = useRef<HTMLDialogElement>(null), [q, setQ] = useState(''), [i, setI] = useState(0)
  const t = (l: L) => l[lang], deux = lang === 'fr' ? '\u00a0: ' : ': '

  const toutes = useMemo<Commande[]>(() => {
    const autre = lang === 'fr' ? 'en' : 'fr'
    return [
      ...(Object.keys(nomsRoutes) as Route[]).map(r => ({ nom: t(nomsRoutes[r]), mots: alias[r] ?? '', icone: 'droite' as const, faire: () => aller(href(lang, r)) })),
      ...projets.map(p => ({ nom: `${p.nom}, ${t(p.genre)}`, mots: `projet project ${p.reel ? 'reel real' : 'concept'}`, icone: 'image' as const, faire: () => aller(href(lang, 'creations', p.slug), 'projet') })),
      { nom: t(ui.autreLangue), mots: 'langue language english francais', icone: 'message', faire: () => aller(href(autre, route ?? 'accueil', slug)) },
      { nom: lang === 'fr' ? 'Son : activer ou couper' : 'Sound: on or off', mots: 'musique audio muet mute', icone: 'son', faire: () => regler({ son: !usePrefs.getState().son }) },
      ...optionsPrefs.heure.map(o => ({ nom: t(ui.lumiere) + deux + t(o.l), mots: 'heure theme sombre clair dark light', icone: (o.v === 'nuit' ? 'nuit' : 'jour') as NomIcone, faire: () => regler({ heure: o.v }) })),
      ...optionsPrefs.qualite.map(o => ({ nom: t(ui.qualite) + deux + t(o.l), mots: 'performance graphisme 3d quality', icone: 'reglages' as const, faire: () => regler({ qualite: o.v }) })),
      { nom: lang === 'fr' ? 'Démonter cette page' : 'Take this page apart', mots: 'coulisses eclater 3d teardown inspect', icone: 'deplacer', faire: () => setTimeout(demonter, 60) },
      ...(studio.courriel ? [{ nom: lang === 'fr' ? 'Copier notre adresse e-mail' : 'Copy our email address', mots: 'mail contact', icone: 'copier' as const, faire: () => { navigator.clipboard.writeText(studio.courriel) } }] : []),
    ]
  }, [lang, route, slug]) // eslint-disable-line

  const vues = useMemo(() => { const m = simple(q).split(/\s+/).filter(Boolean); return toutes.filter(c => m.every(x => simple(c.nom + ' ' + c.mots).includes(x))) }, [q, toutes])
  useEffect(() => { dlg.current!.showModal(); figer(true); return () => figer(false) }, [])
  useEffect(() => setI(0), [q])
  useEffect(() => { document.getElementById(`${id}${i}`)?.scrollIntoView({ block: 'nearest' }) }, [i, id])
  const lancer = (c?: Commande) => { if (!c) return; fermer(); c.faire() }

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
      <ul id={id} role="listbox" className={s.liste}>
        {vues.map((c, k) => <li key={c.nom} id={`${id}${k}`} role="option" aria-selected={k === i} onPointerMove={() => setI(k)} onClick={() => lancer(c)}><Icone nom={c.icone} /><span>{c.nom}</span></li>)}
      </ul>
      {!vues.length && <p className={s.rien}>{t(ui.rienTrouve)}</p>}
    </dialog>
  )
}
