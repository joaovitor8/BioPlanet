import type { MetadataRoute } from 'next'
import { biomas, destaques, eras, paises } from '../lib/dados.ts'
import { hrefEspecie } from '../lib/rota.ts'
import { SITE } from '../lib/site.ts'

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/explore', '/countries', '/biomes', '/sources', ...destaques.map(hrefEspecie), ...Object.keys(paises).map(cc => '/country/' + cc.toLowerCase()), ...biomas.map(b => '/biome/' + b.slug)]
    .map(rota => ({ url: SITE + rota, lastModified: eras.lidoEm }))
}
