import type { Grupo, Risco } from './tipos.ts'

// criados uma vez: montar um formatador a cada quadro do contador pesava no celular
export const fmt = new Intl.NumberFormat('en').format
export const dec = new Intl.NumberFormat('en', { maximumFractionDigits: 1 }).format
export const curto = (n: number) => n >= 1e9 ? dec(n / 1e9) + ' billion' : n >= 1e6 ? dec(n / 1e6) + ' million' : fmt(n)
export const registros = (n: number) => curto(n) + (n === 1 ? ' record' : ' records')
export const simples = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
/** Distância entre um nome e o termo pesquisado: igual, começa com ele, tem uma palavra que começa com ele, contém, não contém. */
export function perto(nome: string, termo: string): number {
  const n = simples(nome), i = n.indexOf(termo)
  return n === termo ? 0 : i === 0 ? 1 : i < 0 ? 4 : /[a-z0-9]/.test(n[i - 1]) ? 3 : 2
}
export const slug = (s: string) => simples(s).replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Encurta no fim da última frase que couber; se nenhuma couber, na última palavra. */
export function corta(s: string, maximo: number): string {
  s = s.replace(/\s*\(\s*[;,]?\s*\)|\s*\[[^\]]*\]/g, '').trim() // a Wikipédia tira a pronúncia e deixa os parênteses vazios; entre colchetes vêm notas
  if (s.length <= maximo) return s
  const frases = [...s.slice(0, maximo + 1).matchAll(/\p{L}{3,}[)\]"”]*[.!?](?=\s|$)/gu)], fim = frases.at(-1)
  return fim ? s.slice(0, fim.index + fim[0].length) : s.slice(0, s.lastIndexOf(' ', maximo)).replace(/[,;:.]$/, '') + '…'
}

export const RISCOS: Record<Risco, string> = { LC: 'Least concern', NT: 'Near threatened', VU: 'Vulnerable', EN: 'Endangered', CR: 'Critically endangered', EW: 'Extinct in the wild', EX: 'Extinct', DD: 'Not enough data to know the risk', NE: 'Risk not assessed' }
export const MESES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const GRUPOS: Record<Grupo, { um: string; varios: string }> = {
  mamifero: { um: 'Mammal', varios: 'Mammals' }, ave: { um: 'Bird', varios: 'Birds' }, reptil: { um: 'Reptile', varios: 'Reptiles' }, anfibio: { um: 'Amphibian', varios: 'Amphibians' }, peixe: { um: 'Fish', varios: 'Fishes' },
  inseto: { um: 'Insect', varios: 'Insects' }, aranha: { um: 'Arachnid', varios: 'Arachnids' }, molusco: { um: 'Mollusc', varios: 'Molluscs' }, outro: { um: 'Other animal', varios: 'Other animals' }, planta: { um: 'Plant', varios: 'Plants' }
}

/** Primeira letra maiúscula: os nomes comuns vêm como se escreve no meio de uma frase. */
export const inicial = (s: string) => s && s[0].toUpperCase() + s.slice(1)

/** Idade de fóssil, em milhões de anos: "between 12 thousand and 2.6 million years". */
export function idade(min: number, max: number): string {
  const [a, b] = [min, max].map(n => n < 1 ? { n: fmt(Math.round(n * 1000)), u: 'thousand' } : { n: dec(n), u: 'million' })
  const fim = `${b.n} ${b.u} years`
  return !min ? 'up to ' + fim : a.n === b.n && a.u === b.u ? fim : `between ${a.n}${a.u === b.u ? '' : ' ' + a.u} and ${fim}`
}
