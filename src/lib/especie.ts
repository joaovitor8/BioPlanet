import { le, reune } from './banco.ts'
import { destaque, paises } from './dados.ts'
import { chaveGbif, numeros, risco } from './fontes/gbif.ts'
import { fotosLivres, taxon } from './fontes/inat.ts'
import { liga } from './fontes/wikidata.ts'
import { resumo } from './fontes/wikipedia.ts'
import { escolheNome, serve } from './regras.ts'
import { slug } from './texto.ts'
import type { Especie } from './tipos.ts'

export type Resposta = Especie | { trocadaPor: number } | null

/** As 36 vêm prontas; as outras saem do banco ou do que as fontes responderem. Só a queda do iNaturalist derruba a página, e só na primeira visita. */
export async function especie(id: number): Promise<Resposta> {
  const pronta = destaque(id)
  if (pronta) return pronta
  const salva = (['animal', 'planta'] as const).find(a => le(a)?.[id]?.taxon)
  const t = salva ? (await reune(salva, id, { taxon: ['iNaturalist', () => taxon(id)] })).taxon : await taxon(id)
  if (t && !t.ativo && t.trocadoPor) return { trocadaPor: t.trocadoPor }
  if (!t || !serve(t)) return null

  const planta = t.reino === 'Plantae', arquivo = planta ? 'planta' : 'animal'
  const { gbif, ligacao, fotos } = await reune(arquivo, id, {
    taxon: ['iNaturalist', async () => t],
    gbif: ['GBIF', () => chaveGbif(t.cientifico, planta)],
    ligacao: ['Wikidata', () => liga(id)],
    fotos: ['iNaturalist', async () => (await fotosLivres([id])).get(id) ?? []]
  })
  const artigo = ligacao?.wikipedia?.split('/wiki/')[1]
  const [n, texto] = await Promise.all([
    gbif ? reune(arquivo, id, { numeros: ['GBIF', () => numeros(gbif)], risco: ['GBIF', () => risco(gbif)] }) : null,
    artigo ? reune(arquivo, id, { resumo: ['Wikipedia', () => resumo(decodeURIComponent(artigo))] }) : null
  ])
  const nome = escolheNome({ inat: t.nome, wikidata: ligacao?.nome ?? null, cientifico: t.cientifico }), onde = (n?.numeros?.paises ?? []).filter(([cc]) => paises[cc])
  return {
    id, slug: slug(nome) || slug(t.cientifico), nome, cientifico: t.cientifico, planta, grupo: t.grupo, resumo: texto?.resumo ?? null,
    fotos: (fotos ?? t.fotos).slice(0, 5), risco: n?.risco ?? null,
    gbif, registros: n?.numeros?.registros || null, meses: n?.numeros?.meses.some(Boolean) ? n.numeros.meses : null, paises: onde.slice(0, 12), totalPaises: onde.length,
    paisesRevisados: false, linhagem: t.linhagem, marinha: false, destaque: false, ligacao
  }
}
