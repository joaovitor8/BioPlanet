import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { Segue } from '@/componentes/Segue'
import { Trecho } from '@/globo/Voo'
import { fontes } from '@/lib/dados'

export const metadata: Metadata = { title: 'Sources', description: `The ${fontes.length} free sources of animal and plant data behind this site, what each one provides and where it appears.` }

export default function Fontes() {
  return <Trecho className="dobra longa" v={{ n: 'fontes', foco: -1 }}><div className="col">
    <h1>Sources</h1>
    <p className="p">Each satellite is a free API that feeds the site. The green ones are open to everyone. The golden ones ask for a free key.</p>
    <ul className="sat">{fontes.map((f, i) => <Segue key={f.nome} como="li" v={{ n: 'fontes', foco: i }}>
      <a href={f.endereco} target="_blank" rel="noreferrer"><i style={{ '--c': f.chave ? 'var(--fauna)' : 'var(--flora)' } as CSSProperties} />{f.nome}</a>
      <div>{f.faz}<small>On this site: {f.onde}</small></div>
    </Segue>)}</ul>
  </div></Trecho>
}
