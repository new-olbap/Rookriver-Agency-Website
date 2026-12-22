import sys,re
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont as inst
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
R='/home/user/rook-river/'
src=open(R+'content/marque.ts').read()
TOUR=re.search(r"TOUR = '([^']+)'",src)[1]; RIV=re.search(r"RIVIERE = '([^']+)'",src)[1]
def mot(txt,eros,x0,k,base):
    f=inst(TTFont(R+'public/fonts/berge.woff2'),{'EROS':eros}); gs=f.getGlyphSet(); cm=f.getBestCmap(); upm=f['head'].unitsPerEm; e=k/upm; d='';x=x0
    for c in txt:
        g=cm[ord(c)]; p=SVGPathPen(gs,ntos=lambda n:('%.2f'%n).rstrip('0').rstrip('.')); gs[g].draw(TransformPen(p,(e,0,0,-e,x,base))); d+=p.getCommands(); x+=gs[g].width*e-.035*k
    return d,x+.035*k
f=TTFont(R+'public/fonts/berge.woff2'); print({a.axisTag:(a.minValue,a.defaultValue,a.maxValue) for a in f['fvar'].axes}, 'HVAR' in f)
for a in (0,50,100):
    g=inst(TTFont(R+'public/fonts/berge.woff2'),{'EROS':a}); cm=g.getBestCmap(); print(a,[g['hmtx'][cm[ord(c)]][0] for c in 'Rookive&'], g['head'].unitsPerEm)
k=100
a,x=mot('Rook',0,0,k,80); b,x=mot('&',50,x+.24*k-0,k,80); c,x=mot('River',100,x+.24*k,k,80); nom=a+b+c
def ecrire(nomf,vb,corps,titre): 
    open(f'{R}public/marque/{nomf}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><title>{titre}</title>{corps}</svg>\n')
import os; os.makedirs(R+'public/marque',exist_ok=True)
V={'sombre':('#081714','#1f6355'),'clair':('#f4f8f6','#8fc3b1')}
for v,(t,r) in V.items():
    mono=f'<path fill="{t}" d="{TOUR}"/><path fill="{r}" d="{RIV}"/>'
    ecrire(f'monogramme-{v}','8 10 89 80',mono,'Rook &amp; River')
    cap=(f['OS/2'].sCapHeight or 700)/f['head'].unitsPerEm*k; s=cap*1.36/80; w=89*s; m=80-cap/2-50*s
    ecrire(f'nom-{v}',f'0 {m+10*s:.2f} {w+16+x:.2f} {80*s:.2f}',f'<g transform="translate({-8*s:.3f} {m:.3f}) scale({s:.4f})">{mono}</g><path fill="{t}" transform="translate({w+16:.2f} 0)" d="{nom}"/>','Rook &amp; River')
