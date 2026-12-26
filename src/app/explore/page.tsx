import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Trecho } from '@/globo/Voo'
import { cartao, destaques, noGlobo } from '@/lib/dados'
import { ameacada } from '@/lib/regras'
import { Grade, GradeDoEndereco, type Item } from './Grade'

export const metadata: Metadata = { title: 'Explore', description: 'Animals and plants from all over the world, with photos and the places where each one lives. Filter by animals, plants or threatened species.' }

export default function Explorar() {
  const itens = destaques.map((e): Item => ({ ...cartao(e), globo: noGlobo(e), em: ['all', e.planta ? 'flora' : 'fauna', ...(ameacada(e.risco) ? ['threatened' as const] : [])] }))
  return <Trecho className="dobra longa explorar" v={{ n: 'especie', e: itens[0].globo }}><div className="col">
    <h1>Explore</h1>
    <Suspense fallback={<Grade itens={itens} filtro="all" />}><GradeDoEndereco itens={itens} /></Suspense>
  </div></Trecho>
}
