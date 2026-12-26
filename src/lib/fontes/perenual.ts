import { chave, MES, pede } from './pede.ts'

export type Cultivo = { rega: string | null; luz: string[]; ciclo: string | null }
const REGA: Record<string, string> = { frequent: 'Frequent', average: 'Moderate', minimum: 'Little', none: 'None' }
const LUZ: Record<string, string> = { 'full sun': 'full sun', 'part shade': 'part shade', 'part sun/part shade': 'part shade', 'filtered shade': 'filtered shade', 'full shade': 'full shade' }
const CICLO: Record<string, string> = { perennial: 'Lives for many years', 'herbaceous perennial': 'Lives for many years', annual: 'Lives for one year', biennial: 'Lives for two years', biannual: 'Lives for two years' }

/** Só os campos usados saem daqui: a resposta da Perenual traz a nossa chave dentro dela. */
export async function cultivo(cientifico: string): Promise<Cultivo | null> {
  const k = chave('PERENUAL_KEY')
  const achadas = await pede<{ data?: { id: number; scientific_name: string[] }[] }>(`https://perenual.com/api/v2/species-list?q=${encodeURIComponent(cientifico)}&key=${k}`, MES, { secreto: true })
  const id = achadas?.data?.find(p => p.scientific_name[0] === cientifico)?.id
  if (!id || id > 3000) return null // shortcut: o plano grátis só abre as fichas 1 a 3000; tirar o limite se a chave for paga
  const f = await pede<{ watering?: string | null; sunlight?: string[]; cycle?: string | null }>(`https://perenual.com/api/v2/species/details/${id}?key=${k}`, MES, { secreto: true })
  const c = { rega: REGA[f?.watering?.toLowerCase() ?? ''] ?? null, luz: [...new Set((f?.sunlight ?? []).flatMap(l => LUZ[l.toLowerCase()] ?? []))], ciclo: CICLO[f?.cycle?.toLowerCase() ?? ''] ?? null }
  return c.rega || c.luz.length || c.ciclo ? c : null
}
