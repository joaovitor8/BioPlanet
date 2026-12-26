import { NextResponse, type NextRequest } from 'next/server'

/** Todo endereço do site é em minúsculas. O desvio é feito aqui, antes das páginas guardadas:
 *  em disco que não separa maiúscula de minúscula, /country/KE guardado tomaria o lugar de /country/ke. */
export function proxy(pedido: NextRequest) {
  const para = new URL(pedido.url)
  para.pathname = para.pathname.toLowerCase()
  return NextResponse.redirect(para, 308)
}
export const config = { matcher: '/:tipo(country|species|biome)/:nome(.*[A-Z].*)' }
