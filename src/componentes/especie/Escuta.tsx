import { paises } from '@/lib/dados'
import type { Completa } from '@/lib/completa'
import type { Especie } from '@/lib/tipos'
import { Credito } from '../Credito'

const dia = (d: string) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })

/** A voz do bicho e, se for ave, onde ela foi vista há pouco. */
export function Escuta({ e, c: { voz: v, avistada: a } }: { e: Especie; c: Completa }) {
  return <section className="sec solo toca"><div className="dois alto">
    {v && <div className="voz"><h2>{e.grupo === 'ave' ? 'Hear its song' : 'Hear its voice'}</h2>
      <audio controls preload="none" src={v.som} aria-label={`Recording of ${e.nome}`} />
      <p className="cred"><Credito rotulo="Recording" fonte="xeno-canto" url={v.link} autor={v.autor} licenca={v.licenca} /></p></div>}
    {a && <div><h2>Seen recently</h2>
      <ul className="teia">{a.lista.map(l => <li key={l.lugar}>{l.lugar}<em className="dia">{dia(l.dia)}</em></li>)}</ul>
      <p className="cred">Public birding spots, {paises[a.pais].nome}, last 30 days. <Credito fonte="eBird" url={'https://ebird.org/species/' + a.codigo} /></p></div>}
  </div></section>
}
