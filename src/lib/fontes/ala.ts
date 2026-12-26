import { mesmoReino } from '../regras.ts'
import { inicial } from '../texto.ts'
import { MES, pede } from './pede.ts'

const LUGARES: Record<string, string> = { AUS: 'Whole country', ACT: 'Australian Capital Territory', NSW: 'New South Wales', NT: 'Northern Territory', QLD: 'Queensland', SA: 'South Australia', TAS: 'Tasmania', VIC: 'Victoria', WA: 'Western Australia' }
const SITUACOES = new Set(['critically endangered', 'endangered', 'vulnerable', 'threatened', 'near threatened', 'rare', 'conservation dependent', 'least concern', 'extinct', 'presumed extinct', 'extinct in the wild'])

/** Listas oficiais da Austrália. Lugar ou situação fora das listas não aparece. */
export async function naAustralia(cientifico: string, planta: boolean): Promise<[estado: string, situacao: string][] | null> {
  const r = await pede<{ classification?: { kingdom?: string }; conservationStatuses?: Record<string, { status?: string }> }>('https://bie-ws.ala.org.au/ws/species/' + encodeURIComponent(cientifico), MES, { limite: 4000 })
  if (!mesmoReino(r?.classification?.kingdom, planta)) return null
  const s = Object.entries(r?.conservationStatuses ?? {}).flatMap(([l, { status }]) => { const situacao = status?.toLowerCase() ?? ''; return LUGARES[l] && SITUACOES.has(situacao) ? [[LUGARES[l], inicial(situacao)] as [string, string]] : [] })
  return s.length ? s : null
}
