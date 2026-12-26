import { procuraSalvas } from '../../../lib/banco.ts'
import { fotosLivres, procura } from '../../../lib/fontes/inat.ts'
import { FonteFora, tenta } from '../../../lib/fontes/pede.ts'
import { cartaoDe } from '../../../lib/lista.ts'
import { serve } from '../../../lib/regras.ts'

/** Primeiro o que já está no banco, depois o iNaturalist. `fotos=1` custa dois pedidos a mais e serve à grade de Explorar. */
export async function GET(pedido: Request) {
  const p = new URL(pedido.url).searchParams, q = p.get('q')?.trim() ?? ''
  if (q.length < 2 || q.length > 60) return new Response(null, { status: 400 })
  const salvas = procuraSalvas(q)
  try {
    const taxa = (await procura(q)).filter(t => serve(t) && !salvas.some(e => e.id === t.id)), pedeFotos = p.has('fotos') && taxa.length > 0
    const fotos = pedeFotos ? await tenta(fotosLivres(taxa.map(t => t.id))) : null
    return Response.json({ itens: [...salvas, ...taxa.map(t => cartaoDe(t, fotos?.get(t.id)?.[0]))] }, { headers: { 'cache-control': pedeFotos && !fotos ? 'no-store' : 'public, max-age=3600' } })
  } catch (e) {
    if (!(e instanceof FonteFora)) throw e
    return salvas.length ? Response.json({ itens: salvas }, { headers: { 'cache-control': 'no-store' } }) : new Response(null, { status: 503 })
  }
}
