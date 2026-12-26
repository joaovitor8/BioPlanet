import type { Completa } from './completa.ts'
import { destaque, paises } from './dados.ts'
import { fmt, idade, MESES } from './texto.ts'
import type { Especie } from './tipos.ts'

/** Texto corrido, o fato que vem logo depois e o trecho da página que o explica. */
export type Pedaco = [texto: string, fato?: string, trecho?: 'where' | 'year' | 'food' | 'origin']
const lista = new Intl.ListFormat('en-GB')

/** O resumo da espécie em frases, só com o que as fontes responderam. */
export function frase(e: Especie, c: Completa): Pedaco[] {
  const lugares = (e.paisesRevisados ? destaque(e.id)?.nativaDe.length : e.totalPaises) ?? 0, so = lugares === 1 && e.paises[0] && paises[e.paises[0][0]].nome
  const frases: Pedaco[][] = []

  const vive = !e.paisesRevisados ? 'Recorded in ' : e.marinha ? 'Seen in ' : e.planta ? 'Grows in ' : 'Lives in '
  if (lugares) frases.push([[vive, so ? `just one place: ${so}` : lugares === 1 ? 'just one place' : `${lugares} countries and territories`, 'where'], ['.']])

  const mes = e.meses && MESES[e.meses.indexOf(Math.max(...e.meses))]
  if (e.registros === 1) frases.push([['There is only ', '1 record', 'where'], [' so far.']])
  else if (e.registros) frases.push([['Recorded ', `${fmt(e.registros)} times`, 'where'], ...(mes ? [[', most often in ', mes, 'year'] as Pedaco] : []), ['.']])

  const nomes = (l: [string, string][] = []) => lista.format([...new Set(l.filter(x => x[1]).map(([, n]) => n))].slice(0, 3)), come = nomes(c.convivio?.come), comido = nomes(e.planta ? [] : c.convivio?.comido)
  if (come || comido) frases.push([[come ? e.planta ? 'Visited by ' : 'Eats ' : 'Eaten by ', come || comido, 'food'], ['.']])

  if (c.fossil) frases.push([[c.fossil.de === 'genero' ? 'The oldest fossil of its genus is ' : 'Its oldest fossil is ', idade(c.fossil.min, c.fossil.max) + ' old', 'origin'], ['.']])
  if (c.mar) frases.push([['Most common where the sea is ', `${String(c.mar.comum[0]).replace('-', '−')} to ${c.mar.comum[1]} °C`, 'origin'], ['.']])
  return frases.flatMap(([primeiro, ...resto], i) => [[(i ? ' ' : '') + primeiro[0], ...primeiro.slice(1)] as Pedaco, ...resto])
}
