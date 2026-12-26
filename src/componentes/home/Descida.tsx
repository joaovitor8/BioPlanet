'use client'
import Link from 'next/link'
import { useEffect, useRef, type CSSProperties } from 'react'
import { calmo } from '../../globo/movimento'
import { medidas } from '../../globo/motor'
import { voaPara } from '../../globo/vistas'
import { caminho, cena, cenaFim, CHAO, entre, nuvemQuePassa, nuvemQueSobe } from '../../lib/descida'

const foto = (nome: string, menor: number, maior: number, sizes: string) => ({ src: `/descida/${nome}-${maior}.webp`, srcSet: `/descida/${nome}-${menor}.webp ${menor}w, /descida/${nome}-${maior}.webp ${maior}w`, sizes, alt: '', loading: 'lazy', decoding: 'async' } as const)
const TELA = '(max-width: 860px) 90svh, max(100vw, 160svh)'
// de cima, na entrada: [imagem, x, y, ordem na fila]; x e y em telas, a partir do centro
const PASSAM = [[0, .34, -.2, 1.1], [1, -.42, .16, 1.7], [2, -.3, -.34, 2.3], [3, .4, .3, 2.8], [0, -.46, .02, 3.9], [2, .3, .06, 4.4], [1, .14, -.1, 5.4], [0, -.16, .06, 5.9]]
// de lado, na descida: [imagem, x, altura, distância]
const SOBEM = [[1, -.52, .42, 1.5], [0, .48, .41, 1.25], [2, .06, .37, 1.1], [3, -.4, .33, .8], [2, .52, .3, .75], [0, -.2, .27, .6], [1, .3, .2, .7], [2, -.55, .12, .9], [3, .6, .08, 1]]
const ALTURA = 1.35 // quantas telas uma nuvem anda quando a pessoa desce tudo
// araras no vale: [atraso em telas, altura na tela, tamanho]
const ARARAS = [[0, .5, 1], [.16, .43, .8], [.24, .55, .7]]
// a parede tem 8 m de largura e vai de 4,6 m acima do chão até 11,4 m abaixo dele
const TOPO = 4.6, ALTO = 16, naParede = (x: number, z: number) => [(x + 4) / 8 * 100, (TOPO - z) / ALTO * 100]
// os túneis das saúvas: as luzes descem e voltam pelo mesmo caminho
const TUNEIS = [[[-2.35, .05], [-2.3, -.5], [-2.05, -1], [-2.2, -1.6], [-1.9, -2.3], [-2.15, -3], [-1.95, -3.7], [-2.2, -4.3]], [[-2.35, .05], [-2.3, -.5], [-2.07, -1], [-2.6, -1.15], [-3.15, -1.05]], [[-2.35, .05], [-2.3, -.5], [-2.05, -1], [-2.2, -1.6], [-1.6, -1.7], [-1.05, -1.62]], [[-2.35, .05], [-2.05, -1], [-2.2, -1.6], [-1.9, -2.3], [-2.12, -2.95], [-1.5, -3.05], [-.95, -2.9]]]
  .map(t => `polygon(${[...t, ...t.slice(1, -1).reverse()].map(([x, z]) => naParede(x, z).map(v => v.toFixed(2) + '%').join(' ')).join(',')})`)
const MORADORES = [[733298, 'handroanthus-albus', 'Golden trumpet tree', 1.75, .95, 1], [464621, 'atta-sexdens', 'Leafcutter ant', -.5, -1.72, 0], [856646, 'rhinodrilus-alatus', 'Giant earthworm', .55, -4.05, 0], [47075, 'southern-long-nosed-armadillo', 'Long-nosed armadillo', 1.95, -3.62, 0]] as const
const nome = (id: number, slug: string, titulo: string, planta: number, style?: CSSProperties) => <Link key={id} className={'nome' + (planta ? ' flora' : '')} href={`/species/${id}-${slug}`} style={style}>{titulo}</Link>

/** Do espaço ao fundo da terra: o globo cresce, as nuvens passam, o vale aparece, a terra sobe por cima dele e acaba dentro de uma ametista. Tudo segue a rolagem. */
export function Descida() {
  const raiz = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = raiz.current!, todos = (s: string) => [...el.querySelectorAll<HTMLElement>(s)], um = (s: string) => el.querySelector<HTMLElement>(s)!
    const palco = um('.palco'), branco = um('.branco'), mar = um('.mar'), vale = um('.vale'), camadas = todos('.vale>img'), passam = todos('.passa-nuvem'), sobem = todos('.sobe-nuvem'), solo = um('.terreno'), corte = um('.corte')
    const grifo = um('.grifo'), araras = todos('.arara'), tiras = todos('.arara img'), fim = um('.fim'), dentro = todos('.gruta img'), sai = um('.sai')
    let u = NaN, vivo = 0, ant = 0, onde = ''
    const mostra = (e: HTMLElement, luz: number, transform = '') => { e.style.visibility = luz > .004 ? 'visible' : 'hidden'; if (luz > .004) { e.style.opacity = String(luz); e.style.transform = transform } }

    const vira = (e: HTMLElement, graus: number, tamanho: number) => { (e.firstElementChild as HTMLElement).style.transform = `rotate(${graus}deg) scale(${tamanho})` } // só o corpo vira: o nome fica reto

    const quadro = (t: number) => {
      const { W, H } = medidas(), q = el.getBoundingClientRect(), alvo = -q.top / H, s = solo.getBoundingClientRect()
      vivo = 0
      if (alvo < -1.2 || q.bottom < 0) { u = alvo; onde = ''; palco.style.display = alvo > 0 ? 'none' : ''; return }
      // a roda do mouse anda aos saltos: a cena alcança a rolagem em poucos quadros
      u = Math.abs(alvo - u) < 2 ? u + (alvo - u) * (1 - Math.exp(-Math.min(.05, (t - ant) / 1000) * (calmo() ? 18 : 9))) : alvo
      if (Math.abs(alvo - u) < .0004) u = alvo; else vivo = requestAnimationFrame(quadro)
      ant = t

      const c = cena(u), w = corte.offsetWidth, enterrado = s.top + corte.offsetHeight * .303 < 0, v = (n: number) => `translate3d(0,${n * H}px,0)`
      palco.style.display = enterrado ? 'none' : '' // sem isto o vale apareceria por trás da caverna
      palco.style.pointerEvents = u > 1.3 ? 'auto' : 'none' // depois das nuvens, o globo não responde mais ao toque
      if (!enterrado) {
        mostra(mar, +c.mar, `${v(-.3 * c.olhar)} scale(${1 + .25 * c.olhar})`)
        mostra(vale, +c.vale); if (c.vale) camadas.forEach((e, i) => { const d = [.04, .11, .24][i] * (1 - c.chega); e.style.transform = `${v(d)} scale(${1 + 1.05 * d})` }) // cresce o tanto que desce: a borda de cima nunca entra na tela
        passam.forEach((e, i) => { const [, x, y, z] = PASSAM[i], n = nuvemQuePassa(z, u); mostra(e, n?.luz ?? 0, n ? `translate3d(${x * n.escala * W}px,${y * n.escala * H}px,0) scale(${n.escala})` : '') })
        sobem.forEach((e, i) => { const [, x, alta, longe] = SOBEM[i], n = nuvemQueSobe(alta, longe, u), y = n.y * ALTURA; mostra(e, u > 2 && u < 4.9 ? entre(1.5, 1.1, Math.abs(y)) : 0, `translate3d(${x * W * (1 + entre(3.8, 4.9, u) * .9)}px,${y * H}px,0) scale(${n.escala})`) })
        mostra(branco, c.branco)
        // o grifo plana sem bater as asas; as araras cruzam o vale batendo
        const g = entre(2.15, 3.72, u); mostra(grifo, c.mar && g < 1 ? 1 : 0, `translate3d(${(-.62 + 1.3 * g) * W}px,${(.14 - .2 * Math.sin(g * 2.6) - .55 * (c.olhar * (u > 3 ? 1 : 0))) * H}px,0)`); vira(grifo, 8 - 15 * g, .62 + .5 * g)
        araras.forEach((e, i) => { const [atraso, y, tam] = ARARAS[i], a = entre(3.95, 6, u - atraso); mostra(e, c.vale && a > 0 && a < 1 ? 1 : 0, `translate3d(${(-.2 + 1.35 * a) * W}px,${(y + .16 - .2 * a + .025 * Math.sin(a * 9 + i)) * H}px,0)`); vira(e, -6 + 4 * Math.sin(a * 9 + i), tam * (.75 + .4 * a)); tiras[i].style.transform = `translateX(${-(Math.floor(u * 22 + i * 3) % 8) * 12.5}%)` })
      }
      // na tela estreita a terra é mais larga que a janela: ela desliza até quem mora em cada altura
      const meio = (H * .5 - s.top) / corte.offsetHeight, foco = caminho([[.12, .669], [.29, .64], [.4, .34], [.45, .34], [.56, .74], [.7, .6], [.83, .56], [1, .5]], meio)
      corte.style.transform = `translate3d(${Math.max(W - w, Math.min(0, W / 2 - foco * w))}px,0,0)`

      const f = fim.getBoundingClientRect(), p = entre(0, 1, -(f.top + (alvo - u) * H) / (fim.offsetHeight - H)), n = cenaFim(p)
      if (f.top < H && f.bottom > 0) { mostra(dentro[0], 1, `scale(${n.fundo})`); mostra(dentro[1], n.luzPerto, `scale(${n.perto})`); mostra(dentro[2], n.luzBoca, `scale(${n.boca})`) }
      mostra(sai, n.titulo, v(.05 * (1 - n.titulo)))

      const chave = c.globo.toFixed(4)
      if (alvo <= -.45) onde = '' // ainda é a vez da capa
      else if (onde !== chave) { onde = chave; voaPara({ n: 'entrada', k: c.globo }) }
    }
    const pede = () => { if (!vivo) { ant = performance.now() - 16; vivo = requestAnimationFrame(quadro) } }
    pede(); addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede)
    return () => { cancelAnimationFrame(vivo); removeEventListener('scroll', pede); removeEventListener('resize', pede) }
  }, [])

  return <section className="descida" ref={raiz}>
    <div className="palco">
      <div className="mar"><img {...foto('mar', 1440, 2880, TELA)} /></div>
      <div className="vale">
        {[2, 1, 0].map(k => <img key={k} {...foto(`vale-${k}`, 1440, 2880, TELA)} />)}
        {Array.from({ length: 28 }, (_, i) => <i key={i} className={'brilho' + (i % 5 < 2 ? ' flora' : '')} style={{ left: `${i * 61.8 % 100}%`, top: `${58 + i * 23.7 % 39}%`, animationDelay: `${-i * 1.7 % 6}s`, animationDuration: `${3.5 + i % 4}s` }} />)}
      </div>
      {SOBEM.map(([k], i) => <img key={i} className="nuvem sobe-nuvem" {...foto(`lado${k}`, 640, 1280, '60vmax')} />)}
      <div className="ave grifo"><img {...foto('grifo', 480, 960, 'min(34vmax, 56svh)')} />{nome(327608, 'ruppells-griffon', 'Rüppell’s griffon', 0)}</div>
      {ARARAS.map((_, i) => <div key={i} className="ave arara"><div><img src="/descida/arara-1760.webp" alt="" loading="lazy" decoding="async" /></div>{!i && nome(19018, 'blue-and-yellow-macaw', 'Blue-and-yellow macaw', 0)}</div>)}
      {PASSAM.map(([k], i) => <img key={i} className="nuvem passa-nuvem" {...foto(`cima${k}`, 640, 1280, '60vmax')} />)}
      <div className="branco" />
    </div>
    <div className="passos" style={{ height: `${CHAO * 100}svh` }}>
      <div className="abre"><h2>Every light is an encounter</h2><p className="p">Someone stopped, looked and took note. Scroll down and see up close where these encounters happen.</p></div>
    </div>
    <div className="terreno toca">
      <div className="corte">
        {[0, 1, 2, 3].map(k => <img key={k} {...foto(`chao-${k}`, 1280, 2560, '(max-width: 860px) 60svh, max(100vw, 110svh)')} />)}
        {TUNEIS.flatMap((t, i) => [0, 1, 2].map(k => <i key={`${i}${k}`} className="brilho anda" style={{ offsetPath: t, animationDelay: `${-k * 13 - i * 4}s` }} />))}
        {MORADORES.map(([id, slug, titulo, x, z, planta]) => { const [left, top] = naParede(x, z); return nome(id, slug, titulo, planta, { left: `${left}%`, top: `${top}%` }) })}
      </div>
    </div>
    <div className="fim toca">
      <div className="gruta">
        {[2, 1, 0].map(k => <img key={k} {...foto(`caverna-${k}`, 1440, 2880, TELA)} />)}
        <div className="sai">
          <h2>Now meet who lives here</h2>
          <p><Link className="bt" href="/explore">Explore the species</Link><Link className="bt vazado" href="/countries">See the countries</Link><Link className="bt vazado" href="/biomes">See the biomes</Link></p>
        </div>
      </div>
    </div>
  </section>
}
