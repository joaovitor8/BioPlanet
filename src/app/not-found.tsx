import type { Metadata } from 'next'
import Link from 'next/link'
import { Busca } from '../componentes/Busca'
import { Trecho } from '../globo/Voo'

export const metadata: Metadata = { title: 'Page not found' }

export default function NaoAchou() {
  return <Trecho v={{ n: 'capa' }} className="capa">
    <h1>This page does not exist</h1>
    <p className="p" style={{ margin: '24px 0' }}>The address may have changed or been mistyped. Search by name or go back to the home page.</p>
    <Busca />
    <Link className="bt" href="/" style={{ width: 'fit-content', marginTop: 22 }}>Back to home</Link>
  </Trecho>
}
