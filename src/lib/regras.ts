import type { Taxon } from './fontes/inat.ts'
import { inicial } from './texto.ts'
import type { Foto, Grupo, Risco } from './tipos.ts'

export function escolheNome({ inat, wikidata, cientifico }: { inat: string | null; wikidata: string | null; cientifico: string }): string {
  const n = inat || wikidata || cientifico
  return inicial(n)
}

const LIVRES: Record<string, Foto['licenca']> = { cc0: 'CC0', 'cc-by': 'CC BY', pd: 'public domain' }
export const licencaLivre = (codigo: string | null): Foto['licenca'] | null => LIVRES[codigo ?? ''] ?? null

/** "(c) Fulana, some rights reserved (CC BY)" vira "Fulana"; sem nome, vazio. */
export const autorDe = (atribuicao: string) => atribuicao.replace(/^\(c\)\s*/i, '').replace(/,?\s*(some|no|all) rights reserved.*$/i, '').trim()

export const ameacada = (r: Risco | null) => r === 'VU' || r === 'EN' || r === 'CR'

const ICONES: Record<string, Grupo> = { Mammalia: 'mamifero', Aves: 'ave', Reptilia: 'reptil', Amphibia: 'anfibio', Actinopterygii: 'peixe', Insecta: 'inseto', Arachnida: 'aranha', Mollusca: 'molusco', Plantae: 'planta' }
export const grupoDe = (iconico: string | null): Grupo => ICONES[iconico ?? ''] ?? 'outro'

/** Plantas e animais dividem nomes: Ficus variegata é figueira e é caramujo. Sem o reino, a base pode falar do outro. */
export const mesmoReino = (reino: string | null | undefined, planta: boolean) => reino?.toLowerCase() === (planta ? 'plantae' : 'animalia')

const HUMANO = 43584 // as fotos são de pessoas, e os nomes científicos antigos são racistas
/** O site é de fauna e flora: ficam fora fungos, híbridos, grupos maiores, fichas aposentadas e gente. */
export const serve = (t: Taxon) => t.id !== HUMANO && t.ativo && t.posto === 'species' && (t.reino === 'Animalia' || t.reino === 'Plantae')
