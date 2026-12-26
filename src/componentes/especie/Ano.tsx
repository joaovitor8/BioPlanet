import type { CSSProperties } from 'react'
import { fmt, MESES } from '@/lib/texto'

/** Doze barras a partir do zero, uma por mês. */
export function Ano({ meses }: { meses: number[] }) {
  const maior = Math.max(...meses), pico = meses.indexOf(maior)
  return <ol className="ano" role="img" aria-label={`Records by month: ${meses.map((n, i) => `${MESES[i]}, ${fmt(n)}`).join('; ')}.`}>
    {meses.map((n, i) => <li key={i} className={i === pico ? 'on' : undefined} title={`${MESES[i]}: ${fmt(n)}`} style={{ '--h': +(n / maior).toFixed(3) } as CSSProperties}><i />{MESES[i].slice(0, 3)}</li>)}
  </ol>
}
