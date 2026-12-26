import { mapas } from '@/lib/fontes/gbif'
import { FonteFora } from '@/lib/fontes/pede'
import { pontosDePng } from '@/lib/pontos'

export async function GET(_: Request, { params }: { params: Promise<{ chave: string }> }) {
  const { chave } = await params
  if (!/^\d{1,10}$/.test(chave)) return new Response(null, { status: 400 })
  try {
    const [oeste, leste] = await mapas(+chave), pontos = await pontosDePng(oeste, leste)
    if (!pontos.length) return new Response(null, { status: 404 })
    return new Response(pontos as Uint16Array<ArrayBuffer>, { headers: { 'content-type': 'application/octet-stream', 'cache-control': 'public, max-age=86400' } })
  } catch (e) {
    if (e instanceof FonteFora) return new Response(null, { status: 503 })
    throw e
  }
}
