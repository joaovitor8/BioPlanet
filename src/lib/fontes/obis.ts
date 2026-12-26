import { MES, pede } from './pede.ts'

/** Em graus Celsius. `comum` é o degrau de 5 °C com mais registros. */
export type Faixa = { de: number; ate: number; comum: [number, number] }
type Degrau = { sst: number; records: number }

/** De onde a onde ficam os registros, sem os 5% de cada ponta. O mar congela perto de −2 °C. */
export function faixa(sst: Degrau[]): Faixa | null {
  const total = sst.reduce((s, d) => s + d.records, 0), degraus = [...sst].sort((a, b) => a.sst - b.sst)
  if (!total) return null
  const ate = (parte: number) => { let soma = 0; return degraus.find(d => (soma += d.records) >= total * parte)!.sst }
  const cheio = degraus.reduce((m, d) => d.records > m.records ? d : m).sst, chao = (n: number) => Math.max(-2, n)
  return { de: chao(ate(.05)), ate: ate(.95) + 5, comum: [chao(cheio), cheio + 5] }
}

export async function temperatura(nomeAceito: string): Promise<Faixa | null> {
  return faixa((await pede<{ sst?: Degrau[] }>('https://api.obis.org/v3/statistics/env?scientificname=' + encodeURIComponent(nomeAceito), MES, { limite: 4000 }))?.sst ?? [])
}
