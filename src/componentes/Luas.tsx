import type { CartaoDados } from '../lib/tipos'
import { Autores } from './Autores'
import { Cartao } from './Cartao'

/** Faixa de espécies que corre para o lado, com o título e os autores das fotos. */
export function Luas({ titulo, itens }: { titulo: string; itens: CartaoDados[] }) {
  return itens.length > 0 && <section className="sec solo toca">
    <h2>{titulo}</h2>
    <div className="luas" tabIndex={0} role="group" aria-label={titulo}>{itens.map(e => <Cartao key={e.id} e={e} />)}</div>
    <Autores itens={itens} />
  </section>
}
