import { slug } from './texto.ts'

/** "41970-jaguar" → 41970. O nome só enfeita o endereço. */
export const idDoSlug = (slug: string) => { const n = /^([1-9]\d{0,8})(-.*)?$/.exec(slug); return n && +n[1] }
/** O nome comum vem de fontes que podem cair: se o endereço científico também desviasse, um mandaria para o outro sem fim. */
export const enderecoCerto = (s: string, e: { id: number; slug: string; cientifico: string; destaque: boolean }) => s === `${e.id}-${e.slug}` || !e.destaque && s === `${e.id}-${slug(e.cientifico)}`
export const hrefEspecie = (e: { id: number; slug: string }) => `/species/${e.id}-${e.slug}`
