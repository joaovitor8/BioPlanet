import { readFileSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Taxon } from './fontes/inat.ts'
import { FonteFora, MES } from './fontes/pede.ts'
import { cartaoDe } from './lista.ts'
import { simples } from './texto.ts'
import type { CartaoDados, Foto, Ligacao } from './tipos.ts'

// O banco do site: um arquivo JSON por assunto, em DB/. Para trocar por um banco de verdade, basta reescrever `le` e `grava`.
// shortcut: o arquivo inteiro é relido e regravado a cada mudança; com alguns milhares de espécies fica lento, e aí é hora do banco de verdade
export type Arquivo = 'animal' | 'planta' | 'pais' | 'bioma'
/** Um assunto de uma fonte. Sem `lidoEm`, a fonte estava fora do ar e será consultada de novo. */
export type Bloco = { fonte: string; lidoEm: string | null; dado: unknown }
type Tabela = Record<string, Record<string, Bloco>>
type Pedidos = Record<string, readonly [fonte: string, busca: () => Promise<unknown>]>

const caminho = (a: Arquivo) => join(/* turbopackIgnore: true */ process.env.BANCO ?? join(/* turbopackIgnore: true */ process.cwd(), 'DB'), a + '.json')
const abertos = new Map<string, { quando: number; tabela: Tabela }>()

/** Nulo quando o arquivo existe mas está estragado. */
export function le(a: Arquivo): Tabela | null {
  const arquivo = caminho(a)
  try {
    const quando = statSync(arquivo).mtimeMs, aberto = abertos.get(arquivo)
    if (aberto?.quando === quando) return aberto.tabela
    const tabela: Tabela = JSON.parse(readFileSync(arquivo, 'utf8').trim() || '{}')
    abertos.set(arquivo, { quando, tabela })
    return tabela
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === 'ENOENT') return {}
    console.warn(`DB/${a}.json não abriu: ${(e as Error).message}`)
    return null
  }
}

/** Lê, junta e grava sem pausa no meio: dois pedidos ao mesmo tempo não apagam um ao outro. */
export function grava(a: Arquivo, novos: Tabela) {
  const tabela = le(a), arquivo = caminho(a), provisorio = `${arquivo}.${process.pid}`
  if (!tabela) return // gravar agora apagaria o que ainda dá para salvar do arquivo estragado
  const tudo = { ...tabela }
  for (const [id, blocos] of Object.entries(novos)) tudo[id] = { ...tudo[id], ...blocos }
  try {
    writeFileSync(provisorio, JSON.stringify(tudo, null, 1) + '\n')
    renameSync(provisorio, arquivo) // troca de uma vez: quem lê nunca pega o arquivo pela metade
  } catch (e) { console.warn(`DB/${a}.json não foi gravado: ${(e as Error).message}`) }
}

/** Cada assunto sai do banco ou, se falta ou passou de 30 dias, da fonte. Com a fonte fora do ar vale o último guardado; sem ele, nulo. */
export async function reune<P extends Pedidos>(a: Arquivo, id: string | number, pedidos: P) {
  const guardados = le(a)?.[id] ?? {}, novos: Record<string, Bloco> = {}
  const pares = await Promise.all(Object.entries(pedidos).map(async ([assunto, [fonte, busca]]) => {
    const velho = guardados[assunto]
    if (velho?.lidoEm && Date.now() - Date.parse(velho.lidoEm) < MES * 1000) return [assunto, velho.dado]
    try {
      const dado = await busca() ?? null
      if ((dado as { inteira?: boolean } | null)?.inteira !== false) novos[assunto] = { fonte, lidoEm: new Date().toISOString(), dado }
      return [assunto, dado]
    } catch (e) {
      if (!(e instanceof FonteFora)) throw e
      console.warn(e.message)
      if (!velho) novos[assunto] = { fonte, lidoEm: null, dado: null }
      return [assunto, velho?.dado ?? null]
    }
  }))
  if (Object.keys(novos).length) grava(a, { [id]: novos })
  return Object.fromEntries(pares) as { [K in keyof P]: Awaited<ReturnType<P[K][1]>> | null }
}

/** Espécies já guardadas, pelo nome comum, científico ou antigo. */
export function procuraSalvas(q: string): CartaoDados[] {
  const s = simples(q.trim())
  return (['animal', 'planta'] as const).flatMap(a => Object.values(le(a) ?? {})).flatMap(r => {
    const t = r.taxon?.dado as Taxon | undefined
    if (!t || !s) return []
    const e = cartaoDe(t, (r.fotos?.dado as Foto[] | null)?.[0], (r.ligacao?.dado as Ligacao | null)?.nome), nomes = [e.nome, e.cientifico, ...(r.antigos?.dado as string[] | null) ?? []].map(simples)
    return nomes.some(n => n.includes(s)) ? [{ e, comeca: nomes.some(n => n.startsWith(s)) }] : []
  }).sort((x, y) => +y.comeca - +x.comeca).map(x => x.e)
}
