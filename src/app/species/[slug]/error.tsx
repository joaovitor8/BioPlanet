'use client'
import Link from 'next/link'
import { Trecho } from '@/globo/Voo'

export default function Falhou({ retry }: { retry: () => void }) {
  return <Trecho v={{ n: 'capa' }} className="capa">
    <h1>This species did not open</h1>
    <p className="p" style={{ margin: '24px 0' }}>We cannot reach iNaturalist right now. That is where the name and photos of this species come from.</p>
    <div className="acoes"><button className="bt" onClick={retry}>Try again</button><Link className="bt vazado" href="/explore">See other species</Link></div>
  </Trecho>
}
