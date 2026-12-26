import fontes from '../dados/fontes.json' with { type: 'json' }
import paises from '../dados/paises.json' with { type: 'json' }
import { inverte, lugarDoPonto, projeta, RAD, volta } from './conta.ts'
import { calmo } from './movimento.ts'
import { FRAGMENTO, VERTICE } from './sombra.ts'

type Aneis = number[][]
type Geo = { p: Record<string, Aneis>; i: Record<string, Aneis> }
export type EspecieAcesa = { planta: boolean; pontos: Uint16Array }
export type Toque = { toca: (cc: string) => void; aponta: (cc: string | null, x: number, y: number) => void; mede: () => void }

export const tela = { W: 0, H: 0, cel: false, K: 1 }
/** Estado atual: o que está na tela agora. */
export const S = { lon: -62, lat: 6, r: 300, x: 0, y: 0, dia: .3, alt: 0, luz: 1, fa: 1, fl: 1, br: 0, ano: 1.4, nasc: 0, nuv: 0, hi: 0 }
/** Destino: para onde o estado atual caminha a cada quadro. */
export const Z = {
  lon: -62, lat: 6, r: 300, x: 0, y: 0, dia: .3, luz: 1, fa: 1, fl: 1, ano: 1.4, nasc: 0, nuv: 0, hi: 0,
  bio: 0, esp: null as EspecieAcesa | null, pais: null as string | null, giro: 0, sat: null as number | null
}
const MISTURA = ['r', 'x', 'y', 'dia', 'luz', 'nasc', 'nuv', 'hi'] as const

let gl: WebGL2RenderingContext | null = null, g2: CanvasRenderingContext2D, telas: HTMLCanvasElement[] = []
let U: Record<string, WebGLUniformLocation | null> = {}
let geo: Geo | null = null, trilhas: [string, Path2D][] | null = null
let bioAtual = 0, lt = 0, geracao = 0, rolou = -1e4 // rolou: a hora da última rolagem
let ligado = false // o programa do globo está pronto na placa de vídeo
let teto = 2, media = 16, quadros = 0 // se a placa de vídeo não acompanha, a resolução desce sozinha
let vivo = 0, ant = 0, orb = 0, espA = 0, espD: EspecieAcesa | null = null
let arrasto: { x: number; y: number; lon: number; lat: number; m: number } | null = null

let aceso = false
const fila: (() => void)[] = []
/** Chama quando a Terra estiver pintada, ou na hora se já estiver. Sem WebGL, chama assim que o globo desiste. */
export function aoAcender(fn: () => void) { if (aceso) fn(); else fila.push(fn) }
function acende(como: 'aceso' | 'parado') {
  document.documentElement.dataset.globo = como
  if (aceso) return
  aceso = true; fila.splice(0).forEach(fn => fn())
  // os contornos só servem para tocar em um país e desenhar a borda: esperam a Terra aparecer
  if (!geo) fetch('/globo/geo.json').then(r => r.json()).then((g: Geo) => { geo = g; acorda() }).catch(() => {})
}

/** Há um globo na tela? Falso sem WebGL e enquanto a placa de vídeo não volta. */
const vendo = () => ligado && !!gl && !gl.isContextLost()
export const acorda = () => { if (!vivo && telas.length && vendo()) { ant = performance.now(); vivo = requestAnimationFrame(passo) } }
const raio = () => S.r * (1 - .38 * S.alt)
const olho = () => ({ lon: S.lon, lat: S.lat, x: S.x, y: S.y, R: raio() })

/** Tamanho da janela agora. `cel` é o mesmo corte de 860 px do CSS. */
export const medidas = () => { const W = document.documentElement.clientWidth; return { W, H: innerHeight, cel: W <= 860 } }
function mede() {
  const K = Math.min(devicePixelRatio, teto)
  Object.assign(tela, medidas(), { K })
  for (const c of telas) { c.width = tela.W * K; c.height = tela.H * K }
}

/** Decodifica fora da linha principal: a página não trava enquanto a Terra chega. Tenta de novo se a rede falhar. */
async function carrega(arquivo: string, vez = 0): Promise<ImageBitmap> {
  try {
    const r = await fetch('/globo/' + arquivo)
    if (!r.ok) throw new Error(`${arquivo}: ${r.status}`)
    return await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' })
  } catch (e) {
    if (vez > 2) throw e
    await new Promise(r => setTimeout(r, 400 << vez))
    return carrega(arquivo, vez + 1)
  }
}

async function prepara(gl: WebGL2RenderingContext) {
  const minha = ++geracao, vale = () => minha === geracao && !gl.isContextLost()
  const p = gl.createProgram()
  for (const [tipo, fonte] of [[gl.VERTEX_SHADER, VERTICE], [gl.FRAGMENT_SHADER, FRAGMENTO]] as const) {
    const x = gl.createShader(tipo)
    if (x) { gl.shaderSource(x, fonte); gl.compileShader(x); gl.attachShader(p, x) }
  }
  gl.linkProgram(p)
  Z.hi = S.hi = lt = 0

  const sobe = (n: string, i: number, im: ImageBitmap) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
    if (n === 'T') gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, im)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    if (n === 'B') { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST) }
    else { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR) }
    im.close(); acorda()
  }
  const leves: [string, string, number][] = [['T', 'terra.webp', 0], ['L', 'luz.webp', 1], ['B', 'biomas.png', 2], ['E', 'era.png', 5], ['N', 'nuvem.webp', 4]]
  const vagas = [...leves, ['H', '', 3] as const]
  for (const [n, , i] of vagas) {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(n === 'T' ? [4, 12, 22, 255] : [0, 0, 0, 255]))
  }
  const chegam = Promise.all(leves.map(([n, a, i]) => carrega(a).then(im => { if (vale()) sobe(n, i, im); return true }, () => false)))
  // a placa compila o programa por conta própria: perguntar antes de ela terminar trava a página
  const ext = gl.getExtension('KHR_parallel_shader_compile')
  while (ext && vale() && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) await new Promise(r => setTimeout(r, 16))
  if (!vale()) return
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'programa do globo')
  gl.useProgram(p)
  U = Object.fromEntries(['res', 'c', 's', 'R', 'l0', 'p0', 'bio', 'br', 'fa', 'fl', 'luz', 'ano', 'nuv', 'sol', 'hi', 'lt', 'T', 'L', 'B', 'H', 'N', 'E'].map(n => [n, gl.getUniformLocation(p, n)]))
  for (const [n, , i] of vagas) gl.uniform1i(U[n], i)
  ligado = true; acorda()

  const [temTerra] = await chegam
  if (!vale()) return
  acende(temTerra ? 'aceso' : 'parado'); acorda()
  // no computador, a Terra ganha o dobro de nitidez depois que a página já está de pé
  const poupa = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
  if (tela.cel || poupa || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 8192) return
  const parada = async () => { while (vale() && performance.now() - rolou < 700) await new Promise(r => setTimeout(r, 150)) } // cada envio engasga a placa por um instante: só com a página quieta
  const nitida = async (n: 'terra8' | 'luz8', i: number) => { // 8 pedaços, um por vez, para não travar a animação
    const cor = n === 'terra8', tx = gl.createTexture(), usa = () => { gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tx) }
    usa(); gl.texStorage2D(gl.TEXTURE_2D, 14, cor ? gl.RGBA8 : gl.R8, 8192, 4096)
    for (let k = 0; k < 8; k++) {
      const im = await carrega(`${n}/${k >> 1}${k & 1}.webp`)
      await new Promise(r => setTimeout(r, 90)); await parada()
      if (!vale()) return
      usa(); gl.texSubImage2D(gl.TEXTURE_2D, 0, (k >> 1) * 2048, (k & 1) * 2048, cor ? gl.RGBA : gl.RED, gl.UNSIGNED_BYTE, im); im.close()
    }
    await parada(); if (!vale()) return
    usa(); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx)
    if (cor) lt = 1; else Z.hi = 1
    acorda()
  }
  setTimeout(() => { if (vale()) nitida('luz8', 3).then(() => { if (vale()) return nitida('terra8', 0) }).catch(() => {}) }, calmo() ? 1200 : 6000) // com animação, espera a abertura acabar
}

function aneis(lista: Aneis, cor: string, fundo: string) {
  const o = olho()
  g2.beginPath()
  for (const an of lista) {
    let x = 0, y = 0, dentro = false
    for (let i = 0; i < an.length; i += 2) {
      x += an[i]; y += an[i + 1]
      const [a, b, z] = projeta(x / 100, y / 100, o)
      if (z < .02) { dentro = false; continue }
      if (dentro) g2.lineTo(a, b); else g2.moveTo(a, b)
      dentro = true
    }
  }
  g2.fillStyle = fundo; g2.fill('evenodd'); g2.strokeStyle = cor; g2.lineWidth = 1.6; g2.lineJoin = 'round'; g2.stroke()
}

function terra(gl: WebGL2RenderingContext) {
  const { K, H } = tela, [c] = telas, a = S.dia, b = S.nasc
  gl.viewport(0, 0, c.width, c.height)
  const v = [-.86 + .41 * a, .52 - .02 * a, -.72 + 1.57 * a], n = Math.hypot(...v), w = [.17, .44, -.88].map((x, i) => x * b + v[i] / n * (1 - b)), r = Math.hypot(...w)
  gl.uniform2f(U.res, c.width, c.height); gl.uniform2f(U.c, S.x * K, (H - S.y) * K); gl.uniform3f(U.s, w[0] / r, w[1] / r, w[2] / r)
  const um: Record<string, number> = { R: raio() * K, l0: S.lon * RAD, p0: S.lat * RAD, ano: S.ano, nuv: S.nuv, sol: Math.max(0, S.nasc * 1.4 - .4), hi: S.hi, lt, bio: bioAtual, br: S.br, fa: S.fa, fl: S.fl, luz: S.luz }
  for (const k in um) gl.uniform1f(U[k], um[k])
  gl.drawArrays(gl.TRIANGLES, 0, 3)
}

function especie(e: EspecieAcesa) {
  const p = e.pontos, o = olho(), t = Math.max(1.6, o.R * .0036)
  g2.globalCompositeOperation = 'lighter'; g2.globalAlpha = espA * (p.length > 9000 ? .75 : .95); g2.fillStyle = e.planta ? '#5fe0b6' : '#ffb63f'
  for (let i = 0; i < p.length; i += 2) {
    const [a, b, z] = projeta(...lugarDoPonto(p[i], p[i + 1]), o)
    if (z > .03) { g2.beginPath(); g2.arc(a, b, t * (.45 + .55 * z), 0, 7); g2.fill() }
  }
  g2.globalCompositeOperation = 'source-over'; g2.globalAlpha = 1
}

/** Página de fontes: cada API é um satélite. */
function satelites(foco: number) {
  const R = raio()
  fontes.forEach((f, i) => {
    const inc = (i * 137.5 % 180) * RAD, rr = R * (1.12 + .055 * (i % 7)), a = orb * (1 + i % 3 * .35) + i * 2.4, on = foco === i, cor = f.chave ? '#ffc27d' : '#8be3b9'
    const pt = (u: number, v: number) => [S.x + rr * (u * Math.cos(inc) - v * .42 * Math.sin(inc)), S.y + rr * (u * Math.sin(inc) + v * .42 * Math.cos(inc)), v]
    const atras = (x: number, y: number, z: number) => z < 0 && Math.hypot(x - S.x, y - S.y) < R
    let pena = false
    g2.beginPath()
    for (let j = 0; j <= 60; j++) {
      const b = j / 60 * 6.2832, [x, y, z] = pt(Math.cos(b), Math.sin(b))
      if (atras(x, y, z)) { pena = false; continue }
      if (pena) g2.lineTo(x, y); else g2.moveTo(x, y)
      pena = true
    }
    g2.strokeStyle = cor; g2.globalAlpha = on ? .95 : .16; g2.lineWidth = on ? 1.8 : 1; g2.stroke(); g2.globalAlpha = 1
    const [x, y, z] = pt(Math.cos(a), Math.sin(a))
    if (!atras(x, y, z)) { g2.beginPath(); g2.arc(x, y, on ? 7 : 3.4, 0, 7); g2.fillStyle = cor; g2.fill() }
  })
}

function desenha() {
  terra(gl!)
  g2.setTransform(tela.K, 0, 0, tela.K, 0, 0); g2.clearRect(0, 0, tela.W, tela.H)
  if (Z.pais && geo) aneis(geo.p[Z.pais] ?? [], '#fff', '#ffffff12')
  if (espD && espA > .01) especie(espD)
  if (Z.sat != null) satelites(Z.sat)
}

function passo(t: number) {
  const quieto = calmo(), dt = Math.min(.05, (t - ant) / 1000), suave = (v: number) => quieto ? 1 : 1 - Math.exp(-dt * v), k = suave(3.1), k2 = suave(5), real = t - ant
  ant = t
  if (real > 4 && real < 160) {
    media += (real - media) * .06
    if (++quadros > 60 && media > 27 && tela.K > 1) { teto = Math.max(1, tela.K * .75); quadros = 0; media = 16; mede() }
  }
  if (!quieto && !arrasto) Z.lon += Z.giro * dt
  const dl = volta(Z.lon - S.lon), dp = Z.lat - S.lat, dist = Math.hypot(dl * Math.cos(S.lat * RAD), dp)
  S.lon = volta(S.lon + dl * k); S.lat += dp * k
  for (const n of MISTURA) S[n] += (Z[n] - S[n]) * k
  S.fa += (Z.fa - S.fa) * k2; S.fl += (Z.fl - S.fl) * k2; S.ano += (Z.ano - S.ano) * suave(2.2)
  S.alt += (Math.min(1, Math.max(0, (dist - 8) / 60)) - S.alt) * k2
  if (Z.bio && Z.bio !== bioAtual && S.br > .06) S.br -= S.br * k2 * 1.6
  else { if (Z.bio) bioAtual = Z.bio; S.br += ((Z.bio ? 1 : 0) - S.br) * k2 }
  if (Z.esp !== espD && espA > .04) espA -= espA * k2 * 1.6
  else { espD = Z.esp ?? espD; espA += ((Z.esp ? 1 : 0) - espA) * k2 }
  orb += dt * .22
  desenha()
  const perto = (a: number, b: number, folga: number) => Math.abs(a - b) < folga
  const parado = dist < .02 && S.alt < .004 && perto(Z.ano, S.ano, .003) && perto(Z.nasc, S.nasc, .003) && perto(Z.nuv, S.nuv, .003) && perto(Z.hi, S.hi, .003)
    && perto(Z.r, S.r, .3) && perto(Z.x, S.x, .3) && perto(Z.y, S.y, .3) && perto(Z.dia, S.dia, .004) && perto(Z.luz, S.luz, .004) && perto(Z.fa, S.fa, .005) && perto(Z.fl, S.fl, .005)
    && perto(Z.bio ? 1 : 0, S.br, .01) && perto(Z.esp ? 1 : 0, espA, .01) && Z.esp === (espA < .02 ? null : espD)
  vivo = vendo() && (!parado || (!quieto && (Z.giro || Z.sat != null))) && !document.hidden ? requestAnimationFrame(passo) : 0
}

/** País sob um ponto da tela. Os menores vêm primeiro, para o Lesoto não sumir dentro da África do Sul. */
function paisEm(x: number, y: number): string | null {
  const q = vendo() && inverte(x, y, olho())
  if (!q || !geo) return null
  const area = (c: string) => (paises as Record<string, { area: number }>)[c]?.area ?? 0
  trilhas ??= Object.entries(geo.p).sort((a, b) => area(a[0]) - area(b[0])).map(([c, lista]) => {
    const p = new Path2D()
    for (const r of lista) { let a = 0, b = 0; for (let i = 0; i < r.length; i += 2) { a += r[i]; b += r[i + 1]; if (i) p.lineTo(a / 100 + 180, 90 - b / 100); else p.moveTo(a / 100 + 180, 90 - b / 100) } p.closePath() }
    return [c, p]
  })
  g2.setTransform(1, 0, 0, 1, 0, 0)
  return trilhas.find(([, p]) => g2.isPointInPath(p, q[0] + 180, 90 - q[1]))?.[0] ?? null
}

/** Liga o globo a dois canvas sobrepostos: a Terra em WebGL e, por cima, contornos e pontos em 2D. Devolve a limpeza. */
export function monta(cg: HTMLCanvasElement, ct: HTMLCanvasElement, toque: Toque): () => void {
  const fim = new AbortController(), op = { signal: fim.signal }, ceu = cg.parentElement!
  telas = [cg, ct]; g2 = ct.getContext('2d')!
  gl = cg.getContext('webgl2', { antialias: false })
  mede()
  const desiste = () => { gl = null; ligado = false; acende('parado') }, liga = () => { if (gl) prepara(gl).catch(desiste); else desiste() }
  liga()
  cg.addEventListener('webglcontextlost', ev => { ev.preventDefault(); ligado = false; acende('parado') }, op) // preventDefault autoriza o navegador a devolver a placa
  cg.addEventListener('webglcontextrestored', liga, op)

  addEventListener('scroll', () => { rolou = performance.now() }, op)
  document.addEventListener('visibilitychange', acorda, op)
  addEventListener('resize', () => { mede(); toque.mede(); acorda() }, op)
  ceu.addEventListener('pointerdown', ev => { arrasto = { x: ev.clientX, y: ev.clientY, lon: Z.lon, lat: Z.lat, m: 0 }; ceu.setPointerCapture(ev.pointerId) }, op)
  ceu.addEventListener('pointermove', ev => {
    if (arrasto) {
      const dx = ev.clientX - arrasto.x, dy = ev.clientY - arrasto.y, k = 57.3 / raio()
      arrasto.m = Math.max(arrasto.m, Math.hypot(dx, dy)); Z.lon = arrasto.lon - dx * k; Z.lat = Math.max(-80, Math.min(80, arrasto.lat + dy * k))
      toque.aponta(null, 0, 0); acorda()
    } else if (ev.pointerType === 'mouse') toque.aponta(paisEm(ev.clientX, ev.clientY), ev.clientX, ev.clientY)
  }, op)
  ceu.addEventListener('pointerleave', () => toque.aponta(null, 0, 0), op)
  ceu.addEventListener('pointercancel', () => { arrasto = null }, op)
  ceu.addEventListener('pointerup', ev => {
    const c = arrasto && arrasto.m < 6 ? paisEm(ev.clientX, ev.clientY) : null
    arrasto = null; toque.aponta(null, 0, 0); acorda()
    if (c) toque.toca(c)
  }, op)
  acorda()
  return () => { fim.abort(); geracao++; cancelAnimationFrame(vivo); vivo = 0; telas = [] }
}
