import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { CSSProperties } from 'react'
import { Barras } from '@/componentes/Barras'
import { Credito } from '@/componentes/Credito'
import { Luas } from '@/componentes/Luas'
import { Trecho } from '@/globo/Voo'
import { reune } from '@/lib/banco'
import { biomas, cartao, destaquesDoPais, enderecoDe, paises } from '@/lib/dados'
import { especiesPorGrupo } from '@/lib/fontes/inat'
import { lista } from '@/lib/lista'
import { curto, dec, fmt, GRUPOS, registros } from '@/lib/texto'

export const revalidate = 300
export const generateStaticParams = () => [] // cada país é montado na primeira visita e fica guardado

export async function generateMetadata({ params }: PageProps<'/country/[cc]'>): Promise<Metadata> {
  const p = paises[(await params).cc.toUpperCase()]
  return p ? { title: p.nome, description: `${p.nome}: ${registros(p.fauna)} of animals and ${registros(p.flora)} of plants, the biomes on its land and the species seen most.` } : {}
}

export default async function PaginaPais({ params }: PageProps<'/country/[cc]'>) {
  const cc = (await params).cc.toUpperCase(), p = paises[cc]
  if (!p) notFound()
  const { inat } = p, { especies: mundo = null, grupos = null } = inat ? await reune('pais', cc, { especies: ['iNaturalist', () => lista({ filtro: 'all', lugar: inat, pagina: 1 })], grupos: ['iNaturalist', () => especiesPorGrupo(inat)] }) : {}
  const terreno = Object.entries(p.biomas).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([id, v]) => { const b = biomas.find(b => b.id === +id)!; return { nome: b.nome, valor: dec(v) + '%', largura: v, href: '/biome/' + b.slug } })
  const vistas = [...grupos ?? []].sort((a, b) => b[1] - a[1]).slice(0, 8)

  return <>
    <Trecho className="dobra" v={{ n: 'pais', cc }}><div className="col">
      <h1>{p.nome}</h1>
      <div className="nums">
        <div><b>{curto(p.fauna)}</b><i style={{ '--c': 'var(--fauna)' } as CSSProperties} />animal records</div>
        <div><b>{curto(p.flora)}</b><i style={{ '--c': 'var(--flora)' } as CSSProperties} />plant records</div>
      </div>
      <p className="cred"><Credito fonte="GBIF" url={`https://www.gbif.org/country/${cc}/summary`} /></p>
    </div></Trecho>

    <Luas titulo="Who lives here" itens={destaquesDoPais(cc).map(cartao)} />
    <Luas titulo="The most recorded species" itens={mundo?.itens ?? []} />

    {terreno.length + vistas.length > 0 && <section className="sec solo toca"><div className="dois alto">
      {terreno.length > 0 && <div><h2>Landscape</h2><Barras itens={terreno} /><p className="cred"><Credito fonte="RESOLVE Ecoregions" url={enderecoDe('RESOLVE Ecoregions')} /></p></div>}
      {vistas.length > 0 && <div><h2>Species seen</h2><Barras itens={vistas.map(([g, n]) => ({ nome: GRUPOS[g].varios, valor: fmt(n), largura: n / vistas[0][1] * 100 }))} /><p className="cred"><Credito fonte="iNaturalist" url={`https://www.inaturalist.org/observations?place_id=${p.inat}&view=species`} /></p></div>}
    </div></section>}
  </>
}
