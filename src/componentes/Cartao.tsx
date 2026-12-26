import Link from 'next/link'
import { ViewTransition } from 'react'
import { hrefEspecie } from '../lib/rota'
import { GRUPOS, simples } from '../lib/texto'
import type { CartaoDados } from '../lib/tipos'
import { Espera } from './Espera'
import { Retrato } from './Retrato'

function Marcado({ texto, termo }: { texto: string; termo: string }) {
  const i = simples(texto).indexOf(termo)
  return i < 0 ? texto : <>{texto.slice(0, i)}<mark>{texto.slice(i, i + termo.length)}</mark>{texto.slice(i + termo.length)}</>
}

/** A foto cresce daqui para a página da espécie. Sem foto livre, entra a silhueta do grupo. Com `termo` (já simplificado), a parte achada fica marcada. */
export function Cartao({ e, termo }: { e: CartaoDados; termo?: string }) {
  return <Link className="lua" href={hrefEspecie(e)} prefetch={e.destaque ? undefined : false} transitionTypes={['abre']}>
    <ViewTransition name={`foto-${e.id}`} share={{ abre: 'abre', default: 'foto' }} default="none">
      <div className={e.foto ? undefined : 'vulto'}>{e.foto ? <Retrato src={e.foto.mini} alt="" pos={e.foto.pos} sizes="(max-width: 860px) 45vw, 290px" /> : <img src={`/silhuetas/${e.grupo}.svg`} alt="" loading="lazy" />}<Espera /></div>
    </ViewTransition>
    <b>{termo ? <Marcado texto={e.nome} termo={termo} /> : e.nome}</b><span>{termo ? <Marcado texto={e.cientifico} termo={termo} /> : GRUPOS[e.grupo].um}</span>
  </Link>
}
