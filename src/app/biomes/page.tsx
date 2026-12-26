import type { Metadata } from 'next'
import Link from 'next/link'
import { Credito } from '@/componentes/Credito'
import { Segue } from '@/componentes/Segue'
import { Trecho } from '@/globo/Voo'
import { biomas, enderecoDe } from '@/lib/dados'
import { dec } from '@/lib/texto'

export const metadata: Metadata = { title: 'Biomes', description: 'The 14 biomes on land, from deserts to mangroves, with how much space each one takes up and who lives there.' }
const ordem = biomas.toSorted((a, b) => b.porcento - a.porcento)

export default function Biomas() {
  return <Trecho className="dobra longa" v={{ n: 'bioma', id: ordem[0].id }}><div className="col">
    <h1>Biomes</h1>
    <p className="p">How much of the land each one covers.</p>
    <ul className="nomes uma">{ordem.map(b => <Segue key={b.id} como="li" v={{ n: 'bioma', id: b.id }}><Link href={'/biome/' + b.slug}>{b.nome}<small>{dec(b.porcento)}%</small></Link></Segue>)}</ul>
    <p className="cred"><Credito rotulo="Map" fonte="RESOLVE Ecoregions" url={enderecoDe('RESOLVE Ecoregions')} /></p>
  </div></Trecho>
}
