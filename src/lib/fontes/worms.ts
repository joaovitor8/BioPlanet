import { mesmoReino } from '../regras.ts'
import { MES, pede } from './pede.ts'

export async function marinha(cientifico: string, planta: boolean): Promise<{ nomeAceito: string } | null> {
  const r = await pede<{ isMarine: number | null; valid_name: string | null; kingdom: string | null }[]>(`https://www.marinespecies.org/rest/AphiaRecordsByName/${encodeURIComponent(cientifico)}?like=false&marine_only=false`, MES, { limite: 4000 })
  const nome = r?.find(x => x.isMarine === 1 && mesmoReino(x.kingdom, planta))?.valid_name
  return nome ? { nomeAceito: nome } : null
}
