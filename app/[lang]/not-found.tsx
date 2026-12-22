import { Section } from '@/components/Eau'
import { Titre } from '@/components/Titre'

export default function Introuvable() {
  return <Section theme="vert"><div className="grille"><Titre niveau={1} taille={1}>Cette page est à sec.</Titre></div></Section>
}
