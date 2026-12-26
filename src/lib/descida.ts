/** A descida da home, do espaço ao chão. `u` é quanto a pessoa rolou, em telas, desde o começo da seção. */
export const CHAO = 5.9 // a tela em que a terra começa a subir por cima do vale

export const entre = (a: number, b: number, v: number) => Math.min(1, Math.max(0, (v - a) / (b - a)))
/** Valor em `u` de uma lista de paradas [tela, valor], com chegada e saída macias. */
export function caminho(paradas: number[][], u: number) {
  const i = paradas.findIndex(p => p[0] > u)
  if (i < 0) return paradas.at(-1)![1]
  if (!i) return paradas[0][1]
  const [a, x] = paradas[i - 1], [b, y] = paradas[i], t = entre(a, b, u)
  return x + (y - x) * t * t * (3 - 2 * t)
}

/** O cenário só troca quando o branco da nuvem cobre tudo. */
export const cena = (u: number) => ({
  globo: entre(.1, 1.9, u),
  branco: caminho([[1.62, 0], [1.96, 1], [2.04, 1], [2.45, 0], [3.45, 0], [3.76, 1], [3.84, 1], [4.3, 0]], u),
  mar: u >= 2 && u < 3.8,
  vale: u >= 3.8,
  olhar: caminho([[2, 1], [2.8, 0], [3.1, 0], [3.8, 1]], u), // 1 olha para baixo, 0 olha para o horizonte
  chega: caminho([[3.8, 0], [6.4, 1]], u) // as camadas do vale assentam no lugar
})

/** Nuvem vista de cima, na entrada: cresce, passa pelo rosto e some. `z` é a ordem na fila. */
export function nuvemQuePassa(z: number, u: number) {
  const d = z - entre(.7, 2.1, u) * 7
  return d < .12 || d > 3.4 || u < .7 ? null : { escala: 1 / d, luz: Math.min(entre(3.4, 2.6, d), entre(.12, .26, d)) }
}
/** Nuvem vista de lado: sobe na tela enquanto a pessoa desce. `longe` é a distância e `alta` a altura dela. */
export function nuvemQueSobe(alta: number, longe: number, u: number) {
  return { escala: 1 / longe, y: (caminho([[2, 1], [2.8, .74], [3.1, .7], [3.8, .34], [4.9, 0]], u) - alta) / longe }
}

/** A entrada na caverna, `p` de 0 a 1: a boca de rocha passa pela pessoa, os cristais de perto abrem e o fundo quase não anda. */
export const cenaFim = (p: number) => ({ boca: 1 + 3.4 * p ** 1.5, luzBoca: entre(.62, .42, p), perto: 1 + 1.5 * p ** 1.5, luzPerto: entre(.95, .7, p), fundo: 1 + .3 * p ** 1.5, titulo: caminho([[.5, 0], [.74, 1]], p) })
