import type { Ligacao } from '../tipos.ts'
import { MES, pede } from './pede.ts'

export const consulta = (inat: number) => 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(
  `SELECT ?n ?en ?comum ?wikipedia ?col ?eol ?commons WHERE{?i wdt:P3151 "${inat}";wdt:P225 ?n. OPTIONAL{?i rdfs:label ?en FILTER(LANG(?en)="en")} OPTIONAL{?i wdt:P1843 ?comum FILTER(LANG(?comum)="en")} OPTIONAL{?i wdt:P10585 ?col} OPTIONAL{?i wdt:P830 ?eol} OPTIONAL{?i wdt:P373 ?commons} OPTIONAL{?wikipedia schema:about ?i;schema:isPartOf <https://en.wikipedia.org/>}} LIMIT 1`)

type Linha = Partial<Record<'n' | 'en' | 'comum' | 'wikipedia' | 'col' | 'eol' | 'commons', { value: string }>>

/** Os códigos da mesma espécie nas outras bases. O nome só vem se não for o próprio nome científico. */
export async function liga(inat: number): Promise<Ligacao | null> {
  const l = (await pede<{ results: { bindings: Linha[] } }>(consulta(inat), MES, { limite: 4000 }))?.results.bindings[0]
  if (!l) return null
  const v = (k: keyof Linha) => l[k]?.value ?? null
  return { nome: [v('en'), v('comum')].find(n => n && n !== v('n')) ?? null, wikipedia: v('wikipedia'), col: v('col'), eol: v('eol'), commons: v('commons') }
}

/** Nome entre aspas de JSON serve de texto no SPARQL: aspas e barras saem escapadas. */
export const consultaNomes = (cientificos: string[]) => 'https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(
  `SELECT ?n ?en ?comum WHERE{VALUES ?n{${cientificos.map(n => JSON.stringify(n)).join(' ')}} ?i wdt:P225 ?n. OPTIONAL{?i rdfs:label ?en FILTER(LANG(?en)="en")} OPTIONAL{?i wdt:P1843 ?comum FILTER(LANG(?comum)="en")}}`)

/** Nomes comuns de várias espécies em um pedido só. O rótulo em inglês costuma ser o próprio nome científico: aí vale o nome popular. Quem não tem nenhum fica de fora. */
export async function nomesComuns(cientificos: string[]): Promise<Map<string, string>> {
  const nomes = new Map<string, string>()
  if (!cientificos.length) return nomes
  const r = await pede<{ results: { bindings: Linha[] } }>(consultaNomes(cientificos), MES, { limite: 4000 })
  for (const { n, en, comum } of r?.results.bindings ?? []) {
    const nome = [en, comum].find(x => x && x.value !== n?.value)?.value
    if (n && nome && !nomes.has(n.value)) nomes.set(n.value, nome)
  }
  return nomes
}

/** O código da ave no eBird. */
export async function codigoEbird(inat: number): Promise<string | null> {
  const r = await pede<{ results: { bindings: { e: { value: string } }[] } }>('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(`SELECT ?e WHERE{?i wdt:P3151 "${inat}";wdt:P3444 ?e}`), MES, { limite: 4000 })
  return r?.results.bindings[0]?.e.value ?? null
}
