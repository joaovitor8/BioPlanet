import { MES, pede } from './pede.ts'

export async function genomas(cientifico: string): Promise<number | null> {
  const r = await pede<{ esearchresult?: { count?: string } }>(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=assembly&retmode=json&retmax=0&term=${encodeURIComponent(`"${cientifico}"[Organism]`)}`, MES, { limite: 4000 })
  return Number(r?.esearchresult?.count) || null
}
