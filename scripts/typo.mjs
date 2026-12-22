// Pose les espaces insécables de la typographie française ( « : ; ? ! », 45 €, 2 h 48 ) dans les textes français du site.
// Usage : npm run typo            corrige      npm run typo -- --verifie   signale seulement (code 1 s'il en manque)
import { globSync, readFileSync, writeFileSync } from 'node:fs'
import ts from 'typescript'

const NB = '\u00a0', verifie = process.argv.includes('--verifie')
export const corriger = t => t.replace(/(?<=^|[^\s:;?!«]) (?=[:;?!»](?:[\s)»…,.\u00a0]|$|\\n))/g, NB).replace(/« (?=\S)/g, '«' + NB)
  .replace(/(?<=\d) (?=(?:€|%|°C|h|min|s|km\/h|km|m[²³]?|cm|mm|kg|g|L|[KkM]o|octets)(?![\wÀ-ÿ²³’/]))/g, NB).replace(/(?<=\d\u00a0h) (?=\d)/g, NB)
/** Un texte est français s'il est rangé sous « fr », ou choisi par « fr ? … » ou « lang === 'fr' ? … ». */
const francais = n => {
  for (let e = n, p = n.parent; p; e = p, p = p.parent) {
    if (ts.isPropertyAssignment(p) && e === p.initializer && /^(fr|en)$/.test(p.name.text ?? '')) return p.name.text === 'fr'
    if (ts.isConditionalExpression(p) && e !== p.condition) { const c = p.condition.getText(); if (/^(fr|lang === 'fr')$/.test(c)) return e === p.whenTrue; if (/^(en|lang === 'en')$/.test(c)) return e === p.whenFalse }
  }
  return false
}
let total = 0
for (const f of globSync('{content,components,app,lib}/**/*.{ts,tsx}')) {
  const source = readFileSync(f, 'utf8'), arbre = ts.createSourceFile(f, source, ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS), la = []
  const voir = n => {
    if ((ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) && francais(n)) { const a = n.getStart(), b = n.getEnd(), avant = source.slice(a + 1, b - 1), apres = corriger(avant); if (avant !== apres) la.push([a + 1, b - 1, apres]) }
    ts.forEachChild(n, voir)
  }
  voir(arbre)
  if (!la.length) continue
  total += la.length; console.log(`${f} : ${la.length}`)
  if (!verifie) writeFileSync(f, la.reduceRight((s, [a, b, x]) => s.slice(0, a) + x + s.slice(b), source))
}
console.log(total ? `${total} texte(s) ${verifie ? 'à corriger' : 'corrigé(s)'}` : 'Rien à corriger')
if (verifie && total) process.exit(1)
