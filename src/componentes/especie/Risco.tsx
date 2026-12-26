import { RISCOS } from '@/lib/texto'
import type { Risco as Categoria } from '@/lib/tipos'

const FASES = ['LC', 'NT', 'VU', 'EN', 'CR', 'EW', 'EX'] as const

/** Quanto maior o risco, menos luz na lua: cheia é pouco preocupante, apagada é extinta. */
export function Risco({ r, url }: { r: Categoria; url: string }) {
  const sabido = FASES.some(f => f === r) // "faltam dados" e "não avaliada" não são degraus da escala
  return <div className="risco">
    {sabido && <ol aria-hidden="true">{FASES.map((f, i) => {
      const luz = 1 - i / 6
      return <li key={f} className={f === r ? 'on' : undefined}><svg viewBox="-11 -11 22 22"><circle r="10" fill="#ffffff14" stroke="#f0efe9" strokeOpacity=".45" />{luz > 0 && <path fill="#f0efe9" d={`M0-10A10 10 0 0 1 0 10A${(10 * Math.abs(2 * luz - 1)).toFixed(2)} 10 0 0 ${luz > .5 ? 1 : 0} 0-10`} />}</svg></li>
    })}</ol>}
    <p><b>{RISCOS[r]}</b><small>Extinction risk: <a href={url} target="_blank" rel="noreferrer">IUCN Red List</a>, via GBIF</small></p>
  </div>
}
