'use client'
import type { ReactNode } from 'react'
import { defilerVers } from '@/components/Vie'

export const Remonter = ({ children }: { children: ReactNode }) => <button type="button" onClick={() => { document.querySelector<HTMLElement>('[data-etape] nav button')?.focus({ preventScroll: true }); defilerVers(0) }}>{children}</button>
