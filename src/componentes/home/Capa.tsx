'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { aoAcender } from '../../globo/motor'
import { alternaMovimento, calmo, useCalmo } from '../../globo/movimento'
import { apaga, camadas, camadasAcesas, iluminaAte, noEscuro } from '../../globo/vistas'
import { Trecho } from '../../globo/Voo'
import { Busca } from '../Busca'

export function Capa({ cortes }: { cortes: number[] }) {
  const fim = cortes.length - 1, quieto = useCalmo()
  const [luzes, setLuzes] = useState(camadasAcesas), relogio = useRef<number[]>([])

  const vaiPara = (i: number) => iluminaAte(cortes[i])
  const para = () => { relogio.current.forEach(clearTimeout); relogio.current = [] }
  /** A história da home: de 1900 até hoje, as luzes acendem em quatro passos. */
  const acende = () => { para(); if (calmo()) vaiPara(fim); else relogio.current = [300, 1800, 3000, 4200].map((ms, i) => window.setTimeout(vaiPara, ms, i)) }

  useEffect(() => {
    let vale = true
    if (noEscuro()) aoAcender(() => { if (vale) acende() }); else vaiPara(fim)
    return () => { vale = false; para() }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao abrir a página
  }, [])

  const luz = (n: 'fauna' | 'flora') => { const v = !luzes[n]; camadas({ [n]: v }); setLuzes({ ...luzes, [n]: v }) }
  const movimento = () => {
    alternaMovimento()
    if (!calmo()) apaga()
    acende()
  }

  return <Trecho v={{ n: 'capa' }} className="capa">
    <h1>Earth, lit by life</h1>
    <div className="painel">
      <div>
        <p className="p">Every light is a place where someone recorded an animal or a plant.<span className="so-globo"> Drag the globe and tap a country to land.</span></p>
        <Busca />
      </div>
      <div className="chaves">
        <button className="so-globo" aria-pressed={luzes.fauna} onClick={() => luz('fauna')} style={{ '--c': 'var(--fauna)' } as CSSProperties}><i />Animals</button>
        <button className="so-globo" aria-pressed={luzes.flora} onClick={() => luz('flora')} style={{ '--c': 'var(--flora)' } as CSSProperties}><i />Plants</button>
        <button id="mov" aria-pressed={!quieto} onClick={movimento}>{quieto ? 'Turn motion on' : 'Motion'}</button>
      </div>
    </div>
  </Trecho>
}
