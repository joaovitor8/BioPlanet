import sharp from 'sharp'

/** Pixels acesos dos dois mapas do GBIF viram pares x, y de um mapa-múndi de 2048 × 1024. */
export async function pontosDePng(esquerda: Buffer | null, direita: Buffer | null, maximo = 2600): Promise<Uint16Array> {
  const todos: [number, number][] = []
  for (const [lado, png] of [[0, esquerda], [1024, direita]] as const) {
    if (!png) continue
    const alfa = await sharp(png).ensureAlpha().extractChannel(3).raw().toBuffer()
    for (let i = 0; i < alfa.length; i++) if (alfa[i]) todos.push([lado + i % 1024, i >> 10])
  }
  // sorteio com semente fixa: a mesma espécie acende sempre os mesmos pontos
  let semente = 1, falta = Math.min(maximo, todos.length)
  const saida: number[] = []
  todos.forEach((p, i) => {
    semente = semente * 48271 % 2147483647
    if (semente / 2147483647 * (todos.length - i) < falta) { saida.push(...p); falta-- }
  })
  return new Uint16Array(saida)
}
