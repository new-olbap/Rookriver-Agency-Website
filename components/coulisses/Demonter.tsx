'use client'
import type { ReactNode } from 'react'
import { Bouton } from '../Bouton'
import { demonter } from '../Demontage'

export const Demonter = ({ children }: { children: ReactNode }) => <Bouton grand icone="deplacer" onClick={demonter}>{children}</Bouton>
