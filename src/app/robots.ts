import type { MetadataRoute } from 'next'
import { destaques } from '../lib/dados.ts'
import { SITE } from '../lib/site.ts'

/** Um buscador que abrisse milhões de espécies gastaria o limite das APIs; ele fica com as 36 que já estão prontas. */
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: destaques.map(d => `/species/${d.id}-`), disallow: ['/api/', '/species/'] }, sitemap: SITE + '/sitemap.xml' }
}
