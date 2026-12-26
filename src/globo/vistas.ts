import paisesJson from '../dados/paises.json' with { type: 'json' }
import type { Pais } from '../lib/tipos.ts'
import { centro, RAD } from './conta.ts'
import { acorda, S, tela, Z, type EspecieAcesa } from './motor.ts'

const paises = paisesJson as unknown as Record<string, Pais>

export type EspecieNoGlobo = { id: number; planta: boolean; marinha: boolean; pontos: string | null } // endereço do .bin
export type Vista =
  | { n: 'capa' } | { n: 'entrada'; k: number }
  | { n: 'pais'; cc: string; longe?: boolean } | { n: 'bioma'; id: number }
  | { n: 'especie'; e: EspecieNoGlobo } | { n: 'fontes'; foco: number }

/** Onde o globo fica na tela em cada tipo de página. */
const lugar = {
  baixa: () => { const { W, H, cel } = tela, r = cel ? W * 1.45 : Math.max(W * .95, H * 1.5); return { x: W * .5, y: H * (cel ? .17 : .235) + r, r } }, // órbita baixa: o horizonte cruza a tela
  foto: () => { const { W, H, cel } = tela; return cel ? { x: W * .5, y: H * .215, r: Math.min(H * .135, W * .36) } : { x: W * .225, y: H * .41, r: Math.min(H * .29, W * .185) } },
  lado: () => { const { W, H, cel } = tela; return cel ? { x: W * .5, y: H * .28, r: Math.min(W * .4, H * .23) } : { x: W * .765, y: H * .53, r: Math.min(H * .4, W * .205) } },
  perto: () => { const { W, H, cel } = tela; return cel ? { x: W * .5, y: H * .29 } : { x: W * .72, y: H * .52 } }
}
const CENTRO_BIOMA: Record<number, [number, number]> = { 1: [-60, -5], 2: [78, 18], 3: [-103, 20], 4: [12, 47], 5: [-117, 45], 6: [95, 58], 7: [22, 2], 8: [68, 47], 9: [-57, -18], 10: [92, 34], 11: [-95, 66], 12: [15, 38], 13: [22, 24], 14: [108, 3] }

const NADA = { bio: 0, esp: null, pais: null, giro: 0, sat: null, dia: .3, nasc: 0, nuv: 0, luz: 1 }
const camada = { fa: 1, fl: 1 }
let ultima: Vista | null = null, naCapa = false, eraCel = false, corteDaCapa = 1.4

/** Raio para caber uma região de tantos graus. */
const cabe = (graus: number) => Math.min(tela.H * 2.5, Math.min(tela.H * .34, tela.cel ? tela.W * .4 : tela.W * .2) / Math.sin(Math.min(80, graus / 2) * RAD))
const graus = (p: Pais, minimo: number) => Math.max(minimo, p.caixa[3] - p.caixa[1], Math.min(p.caixa[2] - p.caixa[0], Math.sqrt(p.area) / 111 * 1.6))
let veuAtual = 0
const veu = (v: number) => { if (v !== veuAtual) document.documentElement.style.setProperty('--veu', String(veuAtual = v)) }
function voa(o: Partial<typeof Z>) { Object.assign(Z, NADA, o); naCapa = false; veu(o.pais && o.r! > tela.H * .6 ? 1 : 0); acorda() }

const guardados = new Map<string, EspecieAcesa>()
function especie(v: Extract<Vista, { n: 'especie' }>) {
  const { e: { pontos, planta, marinha } } = v, esp = pontos && guardados.get(pontos)
  if (esp) {
    const [lon, lat] = centro(esp.pontos)
    return voa({ ...lugar.lado(), lon, lat, esp, dia: .34, fa: 0, fl: 0, giro: marinha ? 3 : 0 })
  }
  voa({ ...lugar.lado(), dia: .34, ...camada })
  if (pontos) fetch(pontos).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => {
    guardados.set(pontos, { planta, pontos: new Uint16Array(b) })
    if (ultima === v) especie(v) // a pessoa ainda está nesta espécie
  }).catch(() => {}) // sem os pontos, o globo fica com as luzes de sempre
}

export function voaPara(v: Vista) {
  ultima = v
  if (!tela.W) return // o globo ainda não montou: `refaz` voa assim que ele montar
  if (document.documentElement.dataset.vista !== v.n) document.documentElement.dataset.vista = v.n
  const { W, H, cel } = tela
  Z.ano = v.n === 'capa' || (v.n === 'entrada' && v.k < .02) ? corteDaCapa : -.4 // só a capa conta as épocas; no resto, todas as luzes acesas
  switch (v.n) {
    case 'capa': { const lon = naCapa ? Z.lon : 100; voa({ ...lugar.baixa(), lon, lat: cel ? -50 : -45, giro: .25, nasc: 1, dia: .1, nuv: .55, ...camada }); naCapa = true; break }
    case 'entrada': { // sai do lado do texto e cresce até encher a tela, sobre o Sudeste Asiático, bem na divisa entre o dia e a noite
      const de = cel ? lugar.foto() : { x: W * .24, y: H * .52, r: Math.min(H * .43, W * .27) }, c = Math.min(1, v.k * 1.8), m = c * c * (3 - 2 * c), apaga = Math.min(1, (1.3 - v.k) * 2), vai = (a: number, b: number) => a + (b - a) * m
      voa({ x: vai(de.x, W / 2), y: vai(de.y, H / 2), r: de.r * (Math.max(W, H) * 3 / de.r) ** v.k, lon: vai(88, 101), lat: vai(20, 15), dia: vai(.6, .5), nuv: .8, fa: camada.fa * apaga, fl: camada.fl * apaga }); break
    }
    case 'pais': { const p = paises[v.cc], l = lugar.lado(); voa({ ...lugar.perto(), lon: p.x, lat: p.y, r: v.longe ? l.r * 1.15 : cabe(graus(p, 6) * 1.1), ...(v.longe ? { x: l.x } : {}), pais: v.cc, dia: .72, ...camada }); break }
    case 'bioma': { const [lon, lat] = CENTRO_BIOMA[v.id]; voa({ ...lugar.lado(), lon, lat, bio: v.id, dia: .78, giro: 2.5, fa: 0, fl: 0 }); break }
    case 'especie': especie(v); break
    case 'fontes': voa({ ...lugar.lado(), r: lugar.lado().r * .72, lon: 60, lat: 12, giro: 6, sat: v.foco, dia: .4, fa: 1, fl: 1 })
  }
}

/** O globo acabou de montar ou a janela mudou de tamanho. */
export function refaz() {
  if (S.r === 300) { // primeira vez: começa no escuro, um pouco abaixo da órbita da capa
    Object.assign(S, lugar.baixa(), { lon: 89, lat: -41, nasc: 1, luz: 0, nuv: .5 }); S.y += tela.H * .12
  }
  if (tela.cel !== eraCel) { eraCel = tela.cel; naCapa = false }
  if (ultima) voaPara(ultima)
}

/** Liga e desliga as luzes de animais e de plantas. */
export function camadas(c: { fauna?: boolean; flora?: boolean }) {
  if (c.fauna != null) camada.fa = Z.fa = +c.fauna
  if (c.flora != null) camada.fl = Z.fl = +c.flora
  acorda()
}
export const camadasAcesas = () => ({ fauna: !!camada.fa, flora: !!camada.fl })

/** Acende os lugares com registro até um ano. O corte vem de `eras.json`. */
export function iluminaAte(corte: number) { Z.ano = corteDaCapa = corte; acorda() }
/** Verdade antes de a Terra acender pela primeira vez. */
export const noEscuro = () => S.ano > 1
/** Volta à noite para acender de novo, quando a pessoa liga o movimento. */
export function apaga() { S.ano = 1.4; S.lon -= 14; S.y += tela.H * .1; acorda() }
