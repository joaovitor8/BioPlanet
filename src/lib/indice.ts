import { biomas, destaques, paises } from './dados.ts'
import { hrefEspecie } from './rota.ts'
import { GRUPOS, simples } from './texto.ts'

export type Achado = { titulo: string; sub: string; href: string; mini?: string }

const INDICE: (Achado & { chave: string })[] = [
  ...destaques.map(e => ({ titulo: e.nome, sub: e.cientifico, href: hrefEspecie(e), mini: e.fotos[0].mini, chave: `${e.nome} ${e.cientifico} ${GRUPOS[e.grupo].um}` })),
  ...biomas.map(b => ({ titulo: b.nome, sub: 'Biome', href: '/biome/' + b.slug, chave: b.nome })),
  ...Object.entries(paises).map(([cc, p]) => ({ titulo: p.nome, sub: 'Country or territory', href: '/country/' + cc.toLowerCase(), chave: p.nome }))
].map(a => ({ ...a, chave: simples(a.chave) }))

/** Procura nos dados que já estão no site: 36 espécies, 14 biomas e 237 países. */
export function buscaLocal(q: string, limite = 7): Achado[] {
  const s = simples(q.trim())
  if (!s) return []
  return INDICE.filter(a => a.chave.includes(s)).sort((a, b) => +b.chave.startsWith(s) - +a.chave.startsWith(s)).slice(0, limite)
}
