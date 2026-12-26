import { autorDe, grupoDe, licencaLivre } from '../regras.ts'
import type { Foto, Grupo } from '../tipos.ts'
import { DIA, MES, pede } from './pede.ts'

export const INAT = 'https://api.inaturalist.org/v2'
/** Nomes em inglês, sem preferir a versão de nenhum país. */
export const LUGAR = 'locale=en'

const foto = 'id:!t,license_code:!t,url:!t,attribution:!t,original_dimensions:(width:!t,height:!t)'
const base = 'id:!t,name:!t,rank:!t,is_active:!t,preferred_common_name:!t,ancestor_ids:!t,iconic_taxon_name:!t,current_synonymous_taxon_ids:!t'
export const camposCurto = `(${base},default_photo:(${foto}))`
export const camposLista = `(count:!t,taxon:${camposCurto})`
export const camposFicha = `(${base},ancestors:(name:!t,rank:!t),taxon_photos:(photo:(${foto})))`
export const camposFoto = `(id:!t,comments_count:!t,photos:(${foto}),taxon:(ancestor_ids:!t),user:(name:!t,login:!t))`

export type Taxon = { id: number; cientifico: string; nome: string | null; posto: string; ativo: boolean; trocadoPor: number | null; reino: string; grupo: Grupo; linhagem: [string, string][]; fotos: Foto[] }
export type Filtro = 'all' | 'fauna' | 'flora' | 'threatened'

type FotoCrua = { id: number; license_code: string | null; url: string; attribution: string; original_dimensions?: { width: number; height: number } | null }
type TaxonCru = {
  id: number; name: string; rank: string; is_active: boolean; preferred_common_name?: string; ancestor_ids: number[]; iconic_taxon_name: string | null; current_synonymous_taxon_ids: number[] | null
  ancestors?: { name: string; rank: string }[]; taxon_photos?: { photo: FotoCrua }[]; default_photo?: FotoCrua | null
}
type Resultado<T> = { total_results: number; results: T[] }

const POSTOS: Record<string, string> = { kingdom: 'Kingdom', phylum: 'Phylum', class: 'Class', order: 'Order', family: 'Family' }

function livre(f: FotoCrua | null | undefined, link: string, quem = ''): Foto[] {
  const licenca = f && licencaLivre(f.license_code), autor = f && (autorDe(f.attribution) || quem), d = f?.original_dimensions
  return licenca && autor ? [{ url: f.url.replace('/square.', '/large.'), mini: f.url.replace('/square.', '/medium.'), autor, licenca, link, ...(d?.width && d.height && { razao: +(d.width / d.height).toFixed(3) }) }] : []
}
const daFicha = (t: TaxonCru) => (t.taxon_photos?.map(p => p.photo) ?? [t.default_photo]).flatMap(f => livre(f, 'https://www.inaturalist.org/photos/' + f?.id))

const leva = (t: TaxonCru): Taxon => ({
  id: t.id, cientifico: t.name, nome: t.preferred_common_name ?? null, posto: t.rank, ativo: t.is_active, trocadoPor: t.current_synonymous_taxon_ids?.length === 1 ? t.current_synonymous_taxon_ids[0] : null, // dividida em várias, não dá para saber qual
 
  reino: t.ancestor_ids.includes(1) ? 'Animalia' : t.ancestor_ids.includes(47126) ? 'Plantae' : 'outro', grupo: grupoDe(t.iconic_taxon_name),
  linhagem: (t.ancestors ?? []).flatMap(a => POSTOS[a.rank] ? [[POSTOS[a.rank], a.name] as [string, string]] : []), fotos: daFicha(t)
})

const fichas = (ids: number[]) => pede<Resultado<TaxonCru>>(`${INAT}/taxa/${ids}?${LUGAR}&fields=${camposFicha}`, MES)

export async function taxon(id: number): Promise<Taxon | null> {
  const t = (await fichas([id]))?.results[0]
  return t ? leva(t) : null
}

export async function procura(q: string): Promise<Taxon[]> {
  const r = await pede<Resultado<TaxonCru>>(`${INAT}/taxa/autocomplete?q=${encodeURIComponent(q)}&taxon_id=1,47126&rank=species&is_active=true&per_page=24&${LUGAR}&fields=${camposCurto}`, MES)
  return (r?.results ?? []).map(leva)
}

/** 24 por página, das mais registradas para as menos. */
export async function maisRegistradas({ filtro = 'all', lugar, pagina }: { filtro?: Filtro; lugar?: number; pagina: number }): Promise<{ total: number; taxa: Taxon[] }> {
  const r = await pede<Resultado<{ taxon: TaxonCru }>>(`${INAT}/observations/species_counts?quality_grade=research&per_page=24&page=${pagina}`
    + `&taxon_id=${filtro === 'fauna' ? '1' : filtro === 'flora' ? '47126' : '1,47126'}${filtro === 'threatened' ? '&csi=VU,EN,CR' : ''}`
    + `${lugar ? `&place_id=${lugar}&introduced=false` : ''}&${LUGAR}&fields=${camposLista}`, DIA, { limite: 15000 })
  return { total: r?.total_results ?? 0, taxa: (r?.results ?? []).map(x => leva(x.taxon)) }
}

/** Fotos livres de até 24 espécies com 2 pedidos: as da ficha e as das observações mais votadas. */
export async function fotosLivres(ids: number[]): Promise<Map<number, Foto[]>> {
  const [f, o] = await Promise.all([fichas(ids), pede<Resultado<{ id: number; comments_count: number; photos: FotoCrua[]; taxon: { ancestor_ids: number[] }; user: { name: string | null; login: string } }>>(
    `${INAT}/observations?taxon_id=${ids}&photo_license=cc0,cc-by&quality_grade=research&order_by=votes&per_page=200&${LUGAR}&fields=${camposFoto}`, MES)])
  const fotos = new Map((f?.results ?? []).map(t => [t.id, daFicha(t)]))
  // shortcut: muita conversa costuma ser sinal de cena curiosa, não de retrato; trocar se aparecer sinal melhor de qualidade
  const fila = (o?.results ?? []).sort((a, b) => +(a.comments_count > 4) - +(b.comments_count > 4))
  for (const { id, photos, taxon, user } of fila) {
    const dona = ids.find(i => taxon.ancestor_ids.includes(i)) // a observação pode ser de uma subespécie
    const foto = photos.flatMap(p => livre(p, 'https://www.inaturalist.org/observations/' + id, user.name || user.login))[0]
    const lista = dona && (fotos.get(dona) ?? [])
    if (lista && foto && !lista.some(x => x.url === foto.url)) fotos.set(dona, [...lista, foto])
  }
  for (const [id, l] of fotos) {
    const i = l.slice(0, 5).findIndex(f => (f.razao ?? 1.4) >= 1.2) // a foto de abertura toma a tela: em pé, ela perderia quase tudo
    if (i > 0) l.unshift(...l.splice(i, 1))
    if (!l.length) fotos.delete(id)
  }
  return fotos
}

export async function especiesPorGrupo(lugar: number): Promise<[Grupo, number][]> {
  const r = await pede<Resultado<{ count: number; taxon: { name: string } }>>(`${INAT}/observations/iconic_taxa_species_counts?place_id=${lugar}&quality_grade=research&fields=(count:!t,taxon:(name:!t))`, DIA)
  return (r?.results ?? []).filter(x => !['Fungi', 'Chromista', 'Protozoa'].includes(x.taxon.name)).map(x => [grupoDe(x.taxon.name), x.count])
}
