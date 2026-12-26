import { setTimeout } from 'node:timers/promises'
import { reune } from './banco.ts'
import { destaque } from './dados.ts'
import { naAustralia } from './fontes/ala.ts'
import { gravuras } from './fontes/bhl.ts'
import { sinonimos } from './fontes/col.ts'
import { vistas } from './fontes/ebird.ts'
import { convivio } from './fontes/globi.ts'
import { naAmericaDoNorte } from './fontes/natureserve.ts'
import { genomas } from './fontes/ncbi.ts'
import { temperatura } from './fontes/obis.ts'
import { gruposMaiores } from './fontes/opentree.ts'
import { fossil } from './fontes/pbdb.ts'
import { tenta } from './fontes/pede.ts'
import { cultivo } from './fontes/perenual.ts'
import { codigoEbird, nomesComuns } from './fontes/wikidata.ts'
import { marinha } from './fontes/worms.ts'
import { voz } from './fontes/xenocanto.ts'
import type { Convivio, Especie } from './tipos.ts'

/** Tudo o que as outras fontes sabem da espécie. O que faltar vem nulo, e a página pula. */
export async function completa(e: Especie) {
  const { id, cientifico, planta } = e, arquivo = planta ? 'planta' : 'animal', col = e.ligacao?.col, revisado = destaque(id)?.convivio
  const pais = e.paises[0]?.[0] // onde ela mais foi registrada
  const [comuns, { antigos, gravuras: livros }, flora, animal, avistada, mar, vizinhos] = await Promise.all([
    reune(arquivo, id, {
      fossil: ['Paleobiology Database', () => fossil(cientifico, planta)],
      grupos: ['Open Tree of Life', () => gruposMaiores(cientifico, e.linhagem.map(l => l[1]))],
      genomas: ['NCBI Taxonomy', () => genomas(cientifico)],
      australia: ['Atlas of Living Australia', () => naAustralia(cientifico, planta)],
      america: ['NatureServe', () => naAmericaDoNorte(cientifico, planta)]
    }),
    (async () => {
      const antigos = col ? (await reune(arquivo, id, { antigos: ['Catalogue of Life', () => sinonimos(col)] })).antigos : null
      const livros = reune(arquivo, id, { gravuras: ['Biodiversity Heritage Library', async () => {
        for (const nome of [cientifico, ...(antigos ?? []).filter(n => n.split(' ').length === 2).slice(0, 2)]) { const g = await gravuras(nome); if (g) return g } // livro antigo usa nome antigo
        return null
      }] })
      return { antigos, ...await Promise.race([livros, setTimeout(3000, { gravuras: null }, { ref: false })]) } // a BHL leva até 15 s: a busca segue por trás e o banco guarda para a próxima visita
    })(),
    planta ? reune(arquivo, id, { cultivo: ['Perenual', () => cultivo(cientifico)] }) : null,
    planta ? null : reune(arquivo, id, { voz: ['xeno-canto', () => voz(cientifico)] }),
    e.grupo === 'ave' && pais ? reune(arquivo, id, { ebird: ['Wikidata', () => codigoEbird(id)] }).then(async ({ ebird }) => {
      const lista = ebird ? await tenta((async () => vistas(ebird, pais))()) : null // fora do banco: em 30 dias já não seria recente
      return ebird && lista?.length ? { codigo: ebird, pais, lista } : null
    }) : null,
    reune(arquivo, id, { marinha: ['WoRMS', () => marinha(cientifico, planta)] }).then(async ({ marinha: m }) => {
      const t = m && (await reune(arquivo, id, { temperatura: ['OBIS', () => temperatura(m.nomeAceito)] })).temperatura
      return m && t ? { ...m, ...t } : null
    }),
    revisado ? null : reune(arquivo, id, { convivio: ['GloBI', () => convivio(cientifico, planta)] }).then(async ({ convivio: c }) => {
      const nomes = c && (await reune(arquivo, id, { nomes: ['Wikidata', async () => Object.fromEntries(await nomesComuns([...c.come, ...c.comido].map(x => x[0])))] })).nomes
      const comNome = (l: Convivio['come']) => l.map(([latim]): [string, string] => [latim, nomes?.[latim] ?? ''])
      return c && { convivio: { come: comNome(c.come), comido: comNome(c.comido) }, nomesDoWikidata: Object.keys(nomes ?? {}).length > 0 }
    })
  ])
  return { ...comuns, antigos, livros, cultivo: flora?.cultivo ?? null, voz: animal?.voz ?? null, avistada, mar, convivio: revisado ?? vizinhos?.convivio ?? null, nomesDoWikidata: !!vizinhos?.nomesDoWikidata }
}
export type Completa = Awaited<ReturnType<typeof completa>>
