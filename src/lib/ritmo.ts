const MINUTO = 60_000, DIA = 86_400_000, POR_MINUTO = 60, POR_DIA = 10_000 // o que o iNaturalist pede em api.inaturalist.org/v1/docs
const ESPERA = 8000 // mais que isto, é melhor avisar logo do que prender a pessoa

/** Segura os pedidos ao iNaturalist no limite que ele aceita: espera um pouco a vez ou desiste na hora.
 *  shortcut: a conta vive na memória de um servidor; com vários, guardar num lugar comum a todos. */
export function comRitmo(busca: typeof fetch): typeof fetch {
  let horas: number[] = [], livre = 0
  return async (pedido, o) => {
    if (new URL(pedido instanceof Request ? pedido.url : pedido).host !== 'api.inaturalist.org') return busca(pedido, o)
    const agora = Date.now()
    horas = horas.filter(h => h > agora - DIA)
    const vez = Math.max(agora, livre, (horas.at(-POR_MINUTO) ?? 0) + MINUTO)
    if (vez - agora > ESPERA || horas.length >= POR_DIA) throw new Error('limite de pedidos ao iNaturalist')
    horas.push(vez)
    if (vez > agora) await new Promise(r => setTimeout(r, vez - agora))
    const r = await busca(pedido, o)
    if (r.status === 429) livre = Date.now() + MINUTO
    return r
  }
}
