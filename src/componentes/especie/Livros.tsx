import type { Gravura } from '@/lib/fontes/bhl'
import type { Especie } from '@/lib/tipos'
import { Credito } from '../Credito'

export const Livros = ({ e, livros }: { e: Especie; livros: Gravura[] }) => <section className="sec solo toca" id="books">
  <h2>In old books</h2>
  <p className="cred">Illustrated pages that mention <i>{e.cientifico}</i> or one of its older names. The drawing may show another species from the same page.</p>
  <div className="livros">{livros.map(l => <figure key={l.pagina}>
    <a href={'https://www.biodiversitylibrary.org/page/' + l.pagina} target="_blank" rel="noreferrer"><img src={`https://www.biodiversitylibrary.org/pagethumb/${l.pagina},700,1000`} alt={`Page from ${l.livro}, ${l.ano}, that mentions ${e.nome}`} loading="lazy" /></a>
    <figcaption className="cred">{l.livro}, {l.ano}. <Credito fonte="Biodiversity Heritage Library" url={'https://www.biodiversitylibrary.org/page/' + l.pagina} licenca="public domain" /></figcaption>
  </figure>)}</div>
</section>
