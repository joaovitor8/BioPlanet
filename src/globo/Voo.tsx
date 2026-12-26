'use client'
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { voaPara, type Vista } from './vistas.ts'

/** Leva o globo ao lugar da página quando ela abre. */
export function Voo({ v }: { v: Vista }) {
  const chave = JSON.stringify(v)
  useEffect(() => voaPara(JSON.parse(chave)), [chave])
  return null
}

/** Trecho da página que leva o globo quando cruza o meio da tela. */
export function Trecho({ v, como: Como = 'section', aoChegar, ...p }: { v: Vista; como?: 'section' | 'div'; aoChegar?: () => void; id?: string; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const el = useRef<HTMLElement & HTMLDivElement>(null), chegou = useRef(aoChegar), chave = JSON.stringify(v)
  useEffect(() => { chegou.current = aoChegar })
  useEffect(() => {
    // `root: document` faz a conta valer também dentro de uma moldura de outro site
    const vigia = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { voaPara(JSON.parse(chave)); chegou.current?.() } }, { root: document, rootMargin: '-45% 0px -45% 0px' })
    vigia.observe(el.current!)
    return () => vigia.disconnect()
  }, [chave])
  return <Como ref={el} {...p} />
}
