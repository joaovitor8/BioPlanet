import { mesmoReino } from '../regras.ts'
import { MES, pede } from './pede.ts'

const PAISES: Record<string, string> = { US: 'United States', CA: 'Canada' }
const SITUACOES: Record<string, string> = { N1: 'Critically imperiled', N2: 'Imperiled', N3: 'Vulnerable', N4: 'Apparently secure', N5: 'Secure', NH: 'Possibly extirpated', NX: 'Presumed extirpated' }
type Nacao = { nationCode: string; roundedNRank: string | null; exotic: boolean }

/** Situação em cada país, não no mundo. Ave migratória tem uma nota por época ("N5B,N5N"): só vale se forem iguais. */
export async function naAmericaDoNorte(cientifico: string, planta: boolean): Promise<[pais: string, situacao: string][] | null> {
  const corpo = { criteriaType: 'species', textCriteria: [{ paramType: 'textSearch', searchToken: cientifico, matchAgainst: 'allScientificNames', operator: 'equals' }], pagingOptions: { page: 0, recordsPerPage: 3 } }
  const r = await pede<{ results?: { nations?: Nacao[]; speciesGlobal?: { infraspecies?: boolean; kingdom?: string } }[] }>('https://explorer.natureserve.org/api/data/speciesSearch', MES, { corpo, limite: 4000 })
  const s = (r?.results?.find(x => !x.speciesGlobal?.infraspecies && mesmoReino(x.speciesGlobal?.kingdom, planta))?.nations ?? []).flatMap(n => {
    const [nota, outra] = new Set((n.roundedNRank ?? '').split(',').map(x => x.replace(/(?<=\d)[BNM]$/, ''))), situacao = !outra && SITUACOES[nota]
    return !n.exotic && PAISES[n.nationCode] && situacao ? [[PAISES[n.nationCode], situacao] as [string, string]] : []
  })
  return s.length ? s : null
}
