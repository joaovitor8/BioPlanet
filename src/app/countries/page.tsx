import type { Metadata } from 'next'
import { Trecho } from '@/globo/Voo'
import { paises } from '@/lib/dados'
import { Lista } from './Lista'

const ordem = Object.entries(paises).map(([cc, p]): [string, string] => [cc, p.nome]).sort((a, b) => a[1].localeCompare(b[1], 'en'))

export const metadata: Metadata = { title: 'Countries', description: `Pick one of ${ordem.length} countries and territories and see the animals and plants recorded there.` }

export default function Paises() {
  return <Trecho className="dobra longa" v={{ n: 'pais', cc: 'EG', longe: true }}><div className="col"><h1>Countries</h1><Lista paises={ordem} /></div></Trecho>
}
