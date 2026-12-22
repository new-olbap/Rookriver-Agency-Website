import { CanvasTexture, LinearFilter } from 'three'

/** Redessine le texte de la page, lettre par lettre et au pixel près, dans une texture que l'eau peut déformer.
 *  Rouge : la phrase dans l'eau (lettres usées). Vert : le titre debout. */
export function texteEcran() {
  const c = document.createElement('canvas'), x = c.getContext('2d')!, tex = new CanvasTexture(c)
  tex.minFilter = tex.magFilter = LinearFilter; tex.generateMipmaps = false
  const poser = (el: HTMLElement | null, police: string, teinte: string, ox: number, oy: number) => {
    if (!el) return
    x.fillStyle = teinte
    for (const l of el.querySelectorAll<HTMLElement>('i')) {
      const r = l.getBoundingClientRect(), taille = parseFloat(getComputedStyle(l).fontSize)
      x.font = `400 ${taille}px ${police}`
      const m = x.measureText(l.textContent!), haut = m.fontBoundingBoxAscent, h = haut + m.fontBoundingBoxDescent
      x.fillText(l.textContent!, r.left - ox, r.top - oy + (r.height - h) / 2 + haut)
    }
  }
  return {
    tex,
    async tracer(cadre: HTMLElement, debout: HTMLElement | null, dansLeau: HTMLElement | null) {
      const famille = getComputedStyle(document.documentElement).getPropertyValue('--police-affiche').split(',')[0].trim()
      await Promise.all([document.fonts.load(`400 40px ${famille}`, 'O'), document.fonts.load('400 40px "Berge usee"', 'O')]).catch(() => {})
      const b = cadre.getBoundingClientRect(), k = Math.min(devicePixelRatio, 1.5)
      c.width = Math.round(b.width * k); c.height = Math.round(b.height * k)
      x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, b.width, b.height); x.globalCompositeOperation = 'lighter'
      poser(debout, famille, '#0f0', b.left, b.top); poser(dansLeau, '"Berge usee"', '#f00', b.left, b.top)
      x.globalCompositeOperation = 'source-over'; tex.dispose(); tex.needsUpdate = true
    },
    detruire: () => tex.dispose(),
  }
}
