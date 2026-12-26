import type { Filtro } from '../../../lib/fontes/inat.ts'
import { FonteFora } from '../../../lib/fontes/pede.ts'
import { lista, ULTIMA } from '../../../lib/lista.ts'

const FILTROS: Filtro[] = ['all', 'fauna', 'flora', 'threatened']

export async function GET(pedido: Request) {
  const q = new URL(pedido.url).searchParams, filtro = FILTROS.find(f => f === q.get('filtro')), pagina = Number(q.get('pagina'))
  if (!filtro || !Number.isInteger(pagina) || pagina < 1 || pagina > ULTIMA) return new Response(null, { status: 400 })
  try {
    const { inteira, ...corpo } = await lista({ filtro, pagina })
    return Response.json(corpo, { headers: { 'cache-control': inteira ? 'public, max-age=3600' : 'no-store' } })
  } catch (e) {
    if (e instanceof FonteFora) return new Response(null, { status: 503 })
    throw e
  }
}
