'use client'
import { useEffect, useState } from 'react'
import type { CartaoDados } from '../lib/tipos'
import { ultimaVence } from '../lib/ultima'

type Resposta = { url: string; itens: CartaoDados[]; fora?: boolean }
let ultima: Resposta | null = null // quem volta de uma espécie encontra a busca como deixou

async function busca(url: string): Promise<CartaoDados[]> {
  const r = await fetch(url)
  if (!r.ok) throw new Error(String(r.status))
  return (await r.json()).itens
}

/** Procura espécies no mundo todo quando a pessoa para de digitar. Nulo enquanto a resposta deste termo não chega. */
export function useMundo(termo: string, fotos = false) {
  const url = termo.length < 2 ? '' : `/api/busca?q=${encodeURIComponent(termo)}${fotos ? '&fotos=1' : ''}`
  const [mundo, setMundo] = useState(ultima), [vence] = useState(() => ultimaVence<CartaoDados[]>())
  useEffect(() => {
    if (!url || ultima?.url === url && !ultima.fora) return
    const chega = (itens: CartaoDados[], fora?: boolean) => setMundo(ultima = { url, itens, fora })
    const t = setTimeout(() => vence(busca(url)).then(itens => { if (itens) chega(itens) }, () => chega([], true)), 350)
    return () => clearTimeout(t)
  }, [url, vence])
  return url && mundo?.url === url ? mundo : null
}
