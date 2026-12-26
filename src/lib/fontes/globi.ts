import type { Convivio } from '../tipos.ts'
import { MES, pede } from './pede.ts'

const VALE = ['eats', 'preysOn', 'pollinatedBy'] // para o GloBI, "eats" inclui carrapato e verme

/** Os 6 nomes de espécie com mais estudos. O nome comum vem depois, do Wikidata. */
async function lado(papel: 'source' | 'target', cientifico: string, tipo: string): Promise<[string, string][]> {
  const outro = papel === 'source' ? 'target' : 'source'
  const r = await pede<{ data?: [string | null, string, number][] }>(`https://api.globalbioticinteractions.org/interaction?${papel}Taxon=${encodeURIComponent(cientifico)}&interactionType=${tipo}&fields=${outro}_taxon_name,interaction_type,number_of_studies&limit=400`, MES, { limite: 4000 })
  const estudos = new Map<string, number>()
  for (const [nome, relacao, n] of r?.data ?? [])
    if (nome && VALE.includes(relacao) && /^[A-Z][a-z]+ [a-z-]{3,}$/.test(nome) && nome !== 'Homo sapiens' && nome !== cientifico) estudos.set(nome, (estudos.get(nome) ?? 0) + n)
  return [...estudos].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([nome]) => [nome, ''])
}

export async function convivio(cientifico: string, planta: boolean): Promise<Convivio | null> {
  const [come, comido] = await Promise.all([lado('source', cientifico, planta ? 'pollinatedBy' : 'eats'), planta ? [] : lado('target', cientifico, 'eats')])
  return come.length + comido.length ? { come, comido } : null
}
