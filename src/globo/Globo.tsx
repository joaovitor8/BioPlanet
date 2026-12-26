'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import paises from '../dados/paises.json' with { type: 'json' }
import { monta } from './motor.ts'
import { refaz } from './vistas.ts'

/** Um só para o site inteiro: mora no layout e não recarrega ao trocar de página. */
export function Globo() {
  const terra = useRef<HTMLCanvasElement>(null), traco = useRef<HTMLCanvasElement>(null), dica = useRef<HTMLDivElement>(null)
  const rota = useRouter()
  useEffect(() => {
    const solta = monta(terra.current!, traco.current!, {
      toca: cc => rota.push(`/pais/${cc.toLowerCase()}`),
      aponta: (cc, x, y) => {
        const d = dica.current
        if (!d) return
        d.style.opacity = cc ? '1' : '0'
        if (cc) { d.textContent = (paises as Record<string, { nome: string }>)[cc]?.nome ?? cc; d.style.transform = `translate(${Math.min(x + 16, innerWidth - 200)}px,${y - 44}px)` }
      },
      mede: refaz
    })
    refaz()
    return solta
  }, [rota])
  return <>
    {/* a imagem só é baixada e mostrada quando não há globo: ver [data-globo=parado] no CSS */}
    <div id="ceu" aria-hidden="true"><img src="/globo/parada.webp" alt="" loading="lazy" /><canvas ref={terra} /><canvas ref={traco} /></div>
    <div id="dica" aria-hidden="true" ref={dica} />
  </>
}
