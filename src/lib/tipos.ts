export type Risco = 'LC' | 'NT' | 'VU' | 'EN' | 'CR' | 'EW' | 'EX' | 'DD' | 'NE'
export type Grupo = 'mamifero' | 'ave' | 'reptil' | 'anfibio' | 'peixe' | 'inseto' | 'aranha' | 'molusco' | 'outro' | 'planta'
export type Foto = { url: string; mini: string; autor: string; licenca: 'CC0' | 'CC BY' | 'public domain'; link: string; pos?: [number, number]; razao?: number } // razao: largura dividida pela altura
/** Em planta, `come` são os visitantes. */
export type Convivio = { come: [cientifico: string, nome: string][]; comido: [string, string][] }
export type Especie = {
  id: number; slug: string; nome: string; cientifico: string; planta: boolean; grupo: Grupo
  resumo: { texto: string; url: string | null } | null
  fotos: Foto[]; risco: Risco | null
  gbif: number | null; registros: number | null; meses: number[] | null; paises: [cc: string, n: number][]
  totalPaises?: number; paisesRevisados: boolean; linhagem: [posto: string, nome: string][]
  marinha: boolean; destaque: boolean; ligacao: Ligacao | null
}
export type CartaoDados = { id: number; slug: string; nome: string; cientifico: string; grupo: Grupo; foto: Foto | null; destaque: boolean }
export type Ligacao = { nome: string | null; wikipedia: string | null; col: string | null; eol: string | null; commons: string | null }
export type Destaque = Especie & { chave: string; ligacao: Ligacao; nativaDe: string[]; biomas: Record<string, number>; convivio: Convivio }
export type Pais = { nome: string; continente: string; x: number; y: number; caixa: [number, number, number, number]; area: number; fauna: number; flora: number; biomas: Record<string, number>; inat: number | null }
export type Bioma = { id: number; slug: string; nome: string; texto: string; area: number; porcento: number; ecorregioes: number; paises: [string, number][] }
export type FonteInfo = { nome: string; faz: string; endereco: string; chave: boolean; onde: string }
