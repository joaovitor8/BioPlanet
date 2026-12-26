import { MES, pede } from './pede.ts'

type Uso = { name?: { scientificName: string; rank: string } }

/** Até 8 nomes que já foram usados, os de espécie primeiro. */
export async function sinonimos(col: string): Promise<string[]> {
  const r = await pede<{ homotypic?: Uso[]; heterotypic?: Uso[] }>(`https://api.checklistbank.org/dataset/3LR/taxon/${encodeURIComponent(col)}/synonyms`, MES, { limite: 4000 })
  const nomes = [...r?.homotypic ?? [], ...r?.heterotypic ?? []].flatMap(u => u.name ?? []).sort((a, b) => +(b.rank === 'species') - +(a.rank === 'species'))
  return [...new Set(nomes.map(n => n.scientificName))].slice(0, 8)
}
