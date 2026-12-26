import { enderecoDe } from '@/lib/dados'
import type { Completa } from '@/lib/completa'
import type { Especie } from '@/lib/tipos'
import { Credito } from '../Credito'

export function OutrosNomes({ e, c }: { e: Especie; c: Completa }) {
  const l = e.ligacao, nomes = c.antigos ?? []
  const bases = [
    ['iNaturalist', 'https://www.inaturalist.org/taxa/' + e.id], ['GBIF', e.gbif && 'https://www.gbif.org/species/' + e.gbif], ['Wikipedia', l?.wikipedia],
    ['Wikimedia Commons', l?.commons && 'https://commons.wikimedia.org/wiki/Category:' + encodeURIComponent(l.commons.replaceAll(' ', '_'))], ['Encyclopedia of Life', l?.eol && 'https://eol.org/pages/' + l.eol]
  ].filter((b): b is [string, string] => !!b[1])
  return <div className="mais-nomes">
    {nomes.length > 0 && <details><summary>{nomes.length > 1 ? `${nomes.length} older scientific names` : '1 older scientific name'}</summary>
      <p><i>{nomes.join(', ')}</i></p><p className="cred"><Credito fonte="Catalogue of Life" url={'https://www.catalogueoflife.org/data/taxon/' + l!.col} /></p></details>}
    <details><summary>See in other databases</summary>
      <ul>{bases.map(([nome, url]) => <li key={nome}><a href={url} target="_blank" rel="noreferrer">{nome}</a></li>)}</ul>{l && <p className="cred"><Credito rotulo="Links between databases" fonte="Wikidata" url={enderecoDe('Wikidata')} /></p>}</details>
  </div>
}
