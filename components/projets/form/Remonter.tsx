'use client'
import type { ReactNode } from 'react'
import { defilerVers } from '@/components/Vie'

export const Remonter = ({ children }: { children: ReactNode }) => <button type="button" onClick={() => defilerVers(0)}>{children}</button>
