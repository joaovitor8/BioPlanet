import { cartao, destaque } from './dados.ts'
import { chaveGbif, risco } from './fontes/gbif.ts'
import { fotosLivres, maisRegistradas, type Filtro, type Taxon } from './fontes/inat.ts'
import { emLotes, tenta } from './fontes/pede.ts'
import { ameacada, escolheNome, serve } from './regras.ts'
import { slug } from './texto.ts'
import type { CartaoDados, Foto } from './tipos.ts'

/** `inteira` é falso quando as fotos não vieram: vale mostrar, não vale guardar. */
export type Pagina = { itens: CartaoDados[]; proxima: number | null; inteira?: boolean }
/** O iNaturalist só entrega as 10 mil primeiras, e são 24 por página. */
export const ULTIMA = 400

/** O cartão de uma espécie do iNaturalist. As 36 usam o nome e a foto escolhidos para o site. */
export function cartaoDe(t: Taxon, foto: Foto | null = t.fotos[0] ?? null, wikidata: string | null = null): CartaoDados {
  const d = destaque(t.id), nome = escolheNome({ inat: t.nome, wikidata, cientifico: t.cientifico })
  return d ? cartao(d) : { id: t.id, slug: slug(nome) || slug(t.cientifico), nome, cientifico: t.cientifico, grupo: t.grupo, foto, destaque: false }
}

/** Uma ameaça que o iNaturalist aponta pode valer só em uma região; quem confirma é a Lista Vermelha, no GBIF. */
async function confirmada(t: Taxon) {
  const chave = await chaveGbif(t.cientifico, t.reino === 'Plantae')
  return !!chave && ameacada(await risco(chave))
}

/** As mais registradas do mundo ou de um lugar, sem as 36 que o site já mostra. */
export async function lista({ filtro, lugar, pagina }: { filtro: Filtro; lugar?: number; pagina: number }): Promise<Pagina> {
  const { total, taxa } = await maisRegistradas({ filtro, lugar, pagina })
  let novas = taxa.filter(t => serve(t) && !destaque(t.id))
  if (filtro === 'threatened') { const sim = await emLotes(novas, 12, confirmada); novas = novas.filter((_, i) => sim[i]) }
  const fotos = novas.length ? await tenta(fotosLivres(novas.map(t => t.id))) : null
  return {
    itens: novas.map(t => cartaoDe(t, fotos?.get(t.id)?.[0])),
    proxima: pagina * 24 < total && pagina < ULTIMA ? pagina + 1 : null, inteira: !novas.length || !!fotos
  }
}
