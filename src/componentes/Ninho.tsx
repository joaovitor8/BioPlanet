import type { Especie } from '../lib/tipos'
import { Miolo } from './Miolo'

/** Um grupo dentro do outro, do reino até a espécie. */
export function Ninho({ e }: { e: Especie }) {
  return <svg viewBox="-215 -430 430 440" role="img" aria-label={`Classification: ${e.linhagem.map(l => l.join(' ')).join(', ')}, species ${e.cientifico}.`}>
    {e.linhagem.map(([posto, nome], i) => {
      const r = 210 - i * 150 / e.linhagem.length
      return <g key={posto}>
        <circle cy={-r} r={r} fill="#8be3b9" fillOpacity=".09" stroke="#8be3b9" strokeOpacity=".5" />
        <text y={-2 * r + 23} textAnchor="middle" fontSize="13" opacity=".8">{posto}</text>
        <text y={-2 * r + 42} textAnchor="middle" fontSize="18" fontWeight="450">{nome}</text>
      </g>
    })}
    <Miolo e={e} y={-60} />
  </svg>
}
