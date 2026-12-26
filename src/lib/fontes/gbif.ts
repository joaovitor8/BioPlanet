import { RISCOS } from '../texto.ts'
import type { Risco } from '../tipos.ts'
import { DIA, MES, pede, pedeBytes } from './pede.ts'

const GBIF = 'https://api.gbif.org/v1'

/** Só vale nome idêntico de espécie; sinônimo leva ao nome aceito. É melhor faltar do que mostrar o bicho errado. */
export async function chaveGbif(cientifico: string, planta: boolean): Promise<number | null> {
  const r = await pede<{ matchType: string; rank?: string; usageKey: number; acceptedUsageKey?: number }>(`${GBIF}/species/match?strict=true&kingdom=${planta ? 'Plantae' : 'Animalia'}&name=${encodeURIComponent(cientifico)}`, MES)
  return r?.matchType === 'EXACT' && r.rank === 'SPECIES' ? r.acceptedUsageKey ?? r.usageKey : null
}

export async function numeros(chave: number): Promise<{ registros: number; meses: number[]; paises: [string, number][] } | null> {
  const r = await pede<{ count: number; facets: { field: string; counts: { name: string; count: number }[] }[] }>(`${GBIF}/occurrence/search?taxonKey=${chave}&limit=0&occurrenceStatus=PRESENT&facet=country&facet=month&facetLimit=300`, DIA)
  if (!r) return null
  const faceta = (campo: string) => r.facets.find(f => f.field === campo)?.counts ?? [], meses = Array<number>(12).fill(0)
  for (const m of faceta('MONTH')) meses[+m.name - 1] = m.count
  return { registros: r.count, meses, paises: faceta('COUNTRY').map(c => [c.name, c.count]) }
}

export async function risco(chave: number): Promise<Risco | null> {
  const codigo = (await pede<{ code?: string }>(`${GBIF}/species/${chave}/iucnRedListCategory`, MES))?.code
  return codigo && codigo in RISCOS ? codigo as Risco : null
}

/** Mapa de registros em dois quadrados de 1024 px, oeste e leste. Quadrado vazio vale null. */
export const mapas = (chave: number) => Promise.all([0, 1].map(async x => {
  const png = await pedeBytes(`https://api.gbif.org/v2/map/occurrence/density/0/${x}/0@2x.png?srs=EPSG:4326&taxonKey=${chave}&style=purpleYellow.point`, DIA)
  return png && png.length >= 100 ? png : null
}))
