import { MES, pede } from './pede.ts'

export type Fossil = { de: 'especie' | 'genero'; nome: string; min: number; max: number }
type Registro = { kgl?: string; fea?: number; fla?: number }

/** Idade, em milhões de anos, do fóssil mais antigo. O reino evita que a figueira Ficus herde a idade do caramujo Ficus. */
export async function fossil(cientifico: string, planta: boolean): Promise<Fossil | null> {
  for (const [de, nome] of [['especie', cientifico], ['genero', cientifico.split(' ')[0]]] as const) {
    const r = await pede<{ records?: Registro[] }>(`https://paleobiodb.org/data1.2/taxa/list.json?name=${encodeURIComponent(nome)}&rel=exact&show=app,class`, MES, { limite: 4000 })
    const x = r?.records?.find(x => x.fea && x.kgl === (planta ? 'Plantae' : 'Animalia'))
    if (x) return { de, nome, min: x.fla ?? 0, max: x.fea! }
  }
  return null
}
