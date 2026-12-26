import { MES, pede } from './pede.ts'

export async function resumo(titulo: string): Promise<{ texto: string; url: string } | null> {
  const r = await pede<{ type: string; extract?: string; content_urls?: { desktop: { page: string } } }>('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(titulo), MES)
  return r?.type === 'standard' && r.extract && r.content_urls ? { texto: r.extract, url: r.content_urls.desktop.page } : null
}
