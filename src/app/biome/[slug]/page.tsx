import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Barras } from '@/componentes/Barras'
import { Credito } from '@/componentes/Credito'
import { Luas } from '@/componentes/Luas'
import { Trecho } from '@/globo/Voo'
import { biomas, cartao, destaquesDoBioma, enderecoDe, paises } from '@/lib/dados'
import { dec, fmt } from '@/lib/texto'

export const dynamicParams = false
export const generateStaticParams = () => biomas.map(b => ({ slug: b.slug }))

const acha = (slug: string) => biomas.find(b => b.slug === slug)

export async function generateMetadata({ params }: PageProps<'/biome/[slug]'>): Promise<Metadata> {
  const b = acha((await params).slug)
  return b ? { title: b.nome, description: `${b.nome}: ${b.texto} One of the 14 biomes on land, with its size, where it is and who lives there.` } : {}
}

export default async function PaginaBioma({ params }: PageProps<'/biome/[slug]'>) {
  const b = acha((await params).slug)
  if (!b) notFound()
  const fonte = <Credito fonte="RESOLVE Ecoregions" url={enderecoDe('RESOLVE Ecoregions')} />

  return <>
    <Trecho className="dobra" v={{ n: 'bioma', id: b.id }}><div className="col">
      <h1>{b.nome}</h1>
      <p className="p">{b.texto}</p>
      <div className="nums">
        <div><b>{fmt(Math.round(b.area / 1000) * 1000)}</b>km²</div>
        <div><b>{dec(b.porcento)}%</b>of all land</div>
      </div>
      <p className="cred">{fonte}</p>
    </div></Trecho>
    <Luas titulo="Who lives here" itens={destaquesDoBioma(b.slug).map(cartao)} />
    <section className="sec solo toca"><div className="dois alto"><div>
      <h2>Where it is</h2>
      <p className="p">The countries that hold the largest parts of it.</p>
      <Barras itens={b.paises.map(([cc, v]) => ({ nome: paises[cc].nome, valor: dec(v) + '%', largura: v / b.paises[0][1] * 100, href: '/country/' + cc.toLowerCase() }))} />
      <p className="cred">{fonte}</p>
    </div></div></section>
  </>
}
