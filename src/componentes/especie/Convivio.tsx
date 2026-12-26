import { Fragment } from 'react'
import { enderecoDe } from '@/lib/dados'
import type { Completa } from '@/lib/completa'
import { inicial } from '@/lib/texto'
import type { Especie } from '@/lib/tipos'
import { Credito } from '../Credito'

/** Nas 36 a lista foi revisada; nas outras vem do GloBI, com os nomes comuns do Wikidata. */
export function Convivio({ e, c }: { e: Especie; c: Completa }) {
  const { come, comido } = c.convivio!
  const listas = ([[e.planta ? 'Visited by' : 'What it eats', come], ['What eats it', e.planta ? [] : comido]] as const).filter(([, l]) => l.length)
  return <div id="food">
    {listas.map(([titulo, lista], i) => <Fragment key={titulo}>
      {i ? <h3>{titulo}</h3> : <h2>{titulo}</h2>}
      <ul className="teia">{lista.map(([latim, nome]) => <li key={latim}>{inicial(nome) || <i>{latim}</i>}{nome && nome !== latim && <em>{latim}</em>}</li>)}</ul>
    </Fragment>)}
    <p className="cred">Relationships recorded in studies.{!e.planta && comido.length > 0 && ' They may include young animals and carcasses.'} <Credito fonte="GloBI" url={`https://www.globalbioticinteractions.org/?sourceTaxon=${encodeURIComponent(e.cientifico)}`} />{c.nomesDoWikidata && <Credito rotulo="Common names" fonte="Wikidata" url={enderecoDe('Wikidata')} />}</p>
  </div>
}
