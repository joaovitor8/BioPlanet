'use client'
import type { ReactNode } from 'react'
import { voaPara, type Vista } from '../globo/vistas'

let relogio: number | undefined

/** O globo acompanha o mouse e o foco do teclado; os 90 ms evitam voar a cada item por onde o mouse só passa. */
export function Segue({ v, como: Como = 'div', children }: { v: Vista; como?: 'div' | 'li'; children: ReactNode }) {
  const voa = () => { clearTimeout(relogio); relogio = window.setTimeout(voaPara, 90, v) }
  return <Como className={Como === 'div' ? 'segue' : undefined} onPointerEnter={ev => { if (ev.pointerType === 'mouse') voa() }} onPointerLeave={() => clearTimeout(relogio)} onFocus={voa}>{children}</Como>
}
