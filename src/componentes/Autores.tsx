import type { CartaoDados } from '../lib/tipos'

/** As fotos pequenas não têm espaço para legenda; os autores ficam aqui, recolhidos. */
export function Autores({ itens }: { itens: CartaoDados[] }) {
  return <details className="cred autores"><summary>Photo credits</summary>
    <p>{itens.map(({ id, nome, foto }) => foto && <span key={id}>{nome}: <a href={foto.link} target="_blank" rel="noreferrer">{foto.autor}</a>, {foto.licenca}. </span>)}Source: iNaturalist.</p>
  </details>
}
