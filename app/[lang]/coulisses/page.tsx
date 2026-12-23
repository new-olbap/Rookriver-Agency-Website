import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { notFound } from 'next/navigation'
import { Bouton } from '@/components/Bouton'
import { Section } from '@/components/Eau'
import { Revele } from '@/components/Revele'
import { Titre } from '@/components/Titre'
import { Demonter } from '@/components/coulisses/Demonter'
import { Essais } from '@/components/coulisses/Essais'
import { Maree } from '@/components/coulisses/Maree'
import { Pesee } from '@/components/coulisses/Pesee'
import { Vague } from '@/components/coulisses/Vague'
import { coulisses as T } from '@/content/coulisses'
import { href } from '@/content/routes'
import { estLangue } from '@/lib/i18n'
import { meta } from '@/lib/seo'
import { BASE } from '@/lib/statique'
import s from './page.module.css'

export async function generateMetadata({ params }: PageProps<'/[lang]/coulisses'>) {
  const { lang } = await params
  return estLangue(lang) ? meta(lang, 'coulisses', T.titrePage, T.description) : {}
}

/** Les chiffres de la page sont lus dans les fichiers du site quand il est construit. */
function mesurer() {
  const fichier = readFileSync(join(process.cwd(), 'public/models/tour.glb')), tour = gunzipSync(fichier), g = JSON.parse(tour.subarray(20, 20 + tour.readUInt32LE(12)).toString())
  const triangles = g.meshes.flatMap((m: { primitives: { indices: number }[] }) => m.primitives).reduce((t: number, p: { indices: number }) => t + g.accessors[p.indices].count / 3, 0) as number
  const fichiers = readdirSync(join(process.cwd(), 'public'), { recursive: true }) as string[], de = (r: RegExp) => fichiers.filter(f => r.test(f)).length
  return { triangles, ko: Math.round(fichier.length / 1024), videos: de(/\.(mp4|webm|mov)$/), images: de(/^img\/.*\.(webp|avif|jpg)$/), onde: readFileSync(join(process.cwd(), 'lib/onde.ts'), 'utf8') }
}

export default async function Page({ params }: PageProps<'/[lang]/coulisses'>) {
  const { lang } = await params
  if (!estLangue(lang)) notFound()
  const m = mesurer(), n = (v: number) => v.toLocaleString(lang), M = T.mains
  return (
    <>
      <Maree lang={lang} chiffres={[n(m.triangles), n(m.ko), n(m.videos)]} />
      <Section theme="nuit" eau className={s.vague}><Vague lang={lang} code={m.onde} /></Section>
      <Section theme="chaux" eau><Pesee lang={lang} /></Section>
      <Section theme="cuivre" eau><Essais lang={lang} tarifs={BASE + href(lang, 'tarifs')} /></Section>
      <Section theme="vert" eau>
        <div className={s.mains}>
          <Titre taille={1}>{M.titre[lang]}</Titre>
          <Revele className={s.images}><strong>{n(m.images)}</strong> <p>{M.images[lang]}</p></Revele>
          <div className={s.nous}><h3>{M.nous.t[lang]}</h3><ul>{M.nous.l.map(x => <Revele comme="li" key={x.fr}>{x[lang]}</Revele>)}</ul></div>
          <div className={s.autres}><h3>{M.autres.t[lang]}</h3><ul>{M.autres.l.map(x => <Revele comme="li" key={x.fr}>{x[lang]}</Revele>)}</ul><a href="/fonts/OFL.txt">{M.licence[lang]}</a></div>
        </div>
      </Section>
      <Section theme="nuit" eau>
        <div className={s.fin}>
          <Titre taille="geant">{T.fin.titre[lang]}</Titre>
          <p className="chapo">{T.fin.chapo[lang]}</p>
          <p className={s.actions}><Demonter>{T.fin.demonter[lang]}</Demonter><Bouton vers="contact" suite="?sujet=projet" genre="ligne" grand>{T.fin.contact[lang]}</Bouton></p>
          <p className={s.secret}>{T.fin.secret[lang]}</p>
        </div>
      </Section>
    </>
  )
}
