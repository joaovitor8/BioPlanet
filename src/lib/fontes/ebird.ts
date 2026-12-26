import { chave, DIA, pede } from './pede.ts'

export type Vista = { lugar: string; dia: string }

/** Onde a ave foi vista nos últimos 30 dias. Só pontos públicos: o resto pode ser a casa de alguém. */
export async function vistas(codigo: string, pais: string): Promise<Vista[]> {
  const r = await pede<{ locName: string; obsDt: string; locationPrivate: boolean }[]>(`https://api.ebird.org/v2/data/obs/${pais}/recent/${encodeURIComponent(codigo)}?back=30&hotspot=true&maxResults=20`, DIA, { cabecalho: { 'x-ebirdapitoken': chave('EBIRD_KEY') } })
  const publicas = (r ?? []).filter(o => !o.locationPrivate)
  return publicas.filter((o, i) => publicas.findIndex(x => x.locName === o.locName) === i).slice(0, 4).map(o => ({ lugar: o.locName.replace(/\s*--\s*/g, ', '), dia: o.obsDt.slice(0, 10) }))
}
