import biomasJson from '../dados/biomas.json' with { type: 'json' }
import destaquesJson from '../dados/destaques.json' with { type: 'json' }
import erasJson from '../dados/eras.json' with { type: 'json' }
import fontesJson from '../dados/fontes.json' with { type: 'json' }
import paisesJson from '../dados/paises.json' with { type: 'json' }
import silhuetasJson from '../dados/silhuetas.json' with { type: 'json' }
import type { Bioma, CartaoDados, Destaque, Especie, FonteInfo, Foto, Grupo, Pais } from './tipos.ts'

export const destaques = destaquesJson as unknown as Destaque[]
export const paises = paisesJson as unknown as Record<string, Pais>
export const biomas = biomasJson as unknown as Bioma[]
export const fontes: FonteInfo[] = fontesJson
/** `cortes`: até onde o globo acende em 1900, 1950, 2000 e hoje. */
export const eras = erasJson
export const silhuetas = silhuetasJson as Record<Grupo, Pick<Foto, 'autor' | 'licenca' | 'link'>>

export const enderecoDe = (nome: string) => fontes.find(f => f.nome === nome)!.endereco

const porId = new Map(destaques.map(d => [d.id, d]))
export const destaque = (id: number) => porId.get(id)

/** Primeiro as que têm o país como casa principal; depois as que vivem em menos países. */
export const destaquesDoPais = (cc: string) => destaques.filter(d => d.nativaDe.includes(cc))
  .sort((a, b) => +(b.nativaDe[0] === cc) - +(a.nativaDe[0] === cc) || a.nativaDe.length - b.nativaDe.length)

export function destaquesDoBioma(slug: string): Destaque[] {
  const b = biomas.find(b => b.slug === slug)
  return b ? destaques.filter(d => (d.biomas[b.id] ?? 0) >= 12).sort((x, y) => y.biomas[b.id] - x.biomas[b.id]) : []
}

export const cartao = ({ id, slug, nome, cientifico, grupo, fotos, destaque }: Especie): CartaoDados => ({ id, slug, nome, cientifico, grupo, foto: fotos[0] ?? null, destaque })
/** O que o globo precisa para acender uma espécie. As 36 têm os pontos prontos; as outras os buscam no GBIF. */
export const noGlobo = ({ id, planta, marinha, destaque, gbif, registros }: Especie) => ({ id, planta, marinha, pontos: destaque ? `/globo/pontos/${id}.bin` : gbif && registros ? `/api/pontos/${gbif}` : null })
