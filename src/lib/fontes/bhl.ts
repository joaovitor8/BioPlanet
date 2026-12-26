import { chave, FonteFora, MES, pede } from './pede.ts'

export type Gravura = { pagina: number; livro: string; ano: number }
type Pagina = { PageID: number; PageTypes?: { PageTypeName: string }[] }
type Titulo = { ShortTitle: string; PublicationDate?: string; Items?: { Volume?: string; Pages?: Pagina[] }[] }

/** O ano mais novo citado: na dúvida, o livro conta como recente e fica de fora. */
const anoDe = (t: string) => Math.max(0, ...(t.match(/\b(1[4-9]|20)\d\d\b/g) ?? []).map(Number))

/** Até 3 gravuras de livros diferentes, de até 1900, que já são de domínio público. Página só de gravura vem antes. */
export async function gravuras(cientifico: string): Promise<Gravura[] | null> {
  const r = await pede<{ Status: string; Result?: ({ Titles?: Titulo[] } | null)[] }>(`https://www.biodiversitylibrary.org/api3?op=GetNameMetadata&name=${encodeURIComponent(cientifico)}&format=json&apikey=${chave('BHL_KEY')}`, MES, { limite: 15000, secreto: true })
  if (r && r.Status !== 'ok') throw new FonteFora('www.biodiversitylibrary.org recusou o pedido') // ela avisa chave errada com código 200
  const achadas = (r?.Result ?? []).flatMap(x => x?.Titles ?? []).flatMap(t => (t.Items ?? []).flatMap(i => {
    const ano = anoDe(i.Volume ?? '') || anoDe(t.PublicationDate ?? '')
    return ano && ano <= 1900 ? (i.Pages ?? []).flatMap(p => { const tipos = (p.PageTypes ?? []).map(x => x.PageTypeName); return tipos.includes('Illustration') ? [{ pagina: p.PageID, livro: t.ShortTitle.trim(), ano, tipos: tipos.length }] : [] }) : []
  })).sort((a, b) => a.tipos - b.tipos)
  const livros = achadas.filter((g, i) => achadas.findIndex(x => x.livro === g.livro) === i).slice(0, 3)
  return livros.length ? livros.map(({ pagina, livro, ano }) => ({ pagina, livro, ano })) : null
}
