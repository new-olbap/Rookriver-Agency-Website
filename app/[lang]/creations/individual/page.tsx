import Etude from '@/components/projets/individual/Etude'
import { metaProjet, pageProjet } from '../projet'

export const generateMetadata = metaProjet('individual')
export default pageProjet('individual', Etude)
