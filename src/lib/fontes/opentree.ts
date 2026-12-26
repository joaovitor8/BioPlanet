import { MES, pede } from './pede.ts'

const OTL = 'https://api.opentreeoflife.org/v3/'

/** Do menor para o maior. Se nenhum grupo bater com os da página, é outro ser com o mesmo nome. */
export async function gruposMaiores(cientifico: string, jaMostrados: string[]): Promise<string[]> {
  const achado = await pede<{ results?: { matches: { is_approximate_match: boolean; taxon: { ott_id: number } }[] }[] }>(OTL + 'tnrs/match_names', MES, { corpo: { names: [cientifico] }, limite: 4000 })
  const id = achado?.results?.[0]?.matches.find(m => !m.is_approximate_match)?.taxon.ott_id
  if (!id) return []
  const ficha = await pede<{ lineage?: { name: string; rank: string }[] }>(OTL + 'taxonomy/taxon_info', MES, { corpo: { ott_id: id, include_lineage: true }, limite: 4000 })
  const grupos = ficha?.lineage ?? []
  if (!grupos.some(g => jaMostrados.includes(g.name))) return []
  return grupos.filter(g => /^[A-Z][a-z]+$/.test(g.name) && g.rank !== 'genus' && g.rank !== 'kingdom' && !jaMostrados.includes(g.name)).map(g => g.name)
}
