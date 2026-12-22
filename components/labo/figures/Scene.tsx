'use client'
import type { PropsExperience } from '../types'

export default function Scene({ lang }: PropsExperience) {
  return <p>{lang === 'fr' ? 'Expérience en construction.' : 'Experiment under construction.'}</p>
}
