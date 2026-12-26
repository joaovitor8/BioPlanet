export const RAD = Math.PI / 180
/** De onde se olha: centro do globo na tela (x, y), raio R e o lugar que está de frente. */
export type Olho = { lon: number; lat: number; x: number; y: number; R: number }

export const volta = (graus: number) => ((graus + 540) % 360 + 360) % 360 - 180

/** Posição na tela. z > 0 é o lado visível. */
export function projeta(lon: number, lat: number, o: Olho): [x: number, y: number, z: number] {
  const c = Math.cos(o.lat * RAD), s = Math.sin(o.lat * RAD), a = (lon - o.lon) * RAD
  const f = Math.cos(lat * RAD), y1 = Math.sin(lat * RAD), z1 = f * Math.cos(a)
  return [o.x + o.R * f * Math.sin(a), o.y - o.R * (c * y1 - s * z1), s * y1 + c * z1]
}

export function inverte(px: number, py: number, o: Olho): [lon: number, lat: number] | null {
  const x = (px - o.x) / o.R, y = (o.y - py) / o.R, d = x * x + y * y
  if (d >= 1) return null
  const z = Math.sqrt(1 - d), c = Math.cos(o.lat * RAD), s = Math.sin(o.lat * RAD)
  return [volta(o.lon + Math.atan2(x, c * z - s * y) / RAD), Math.asin(c * y + s * z) / RAD]
}

/** Os pontos são pares coluna, linha de uma grade de 2048 por 1024 que cobre o mundo. */
export const lugarDoPonto = (coluna: number, linha: number): [lon: number, lat: number] => [(coluna + .5) / 2048 * 360 - 180, 90 - (linha + .5) / 1024 * 180]

/** Média na esfera, para não errar em quem vive dos dois lados da linha de data. */
export function centro(pts: Uint16Array): [lon: number, lat: number] {
  let x = 0, y = 0, z = 0
  for (let i = 0; i < pts.length; i += 2) {
    const [lon, lat] = lugarDoPonto(pts[i], pts[i + 1]), a = lon * RAD, b = lat * RAD
    x += Math.cos(b) * Math.sin(a); y += Math.sin(b); z += Math.cos(b) * Math.cos(a)
  }
  return [Math.atan2(x, z) / RAD, Math.max(-62, Math.min(62, Math.atan2(y, Math.hypot(x, z)) / RAD))]
}
