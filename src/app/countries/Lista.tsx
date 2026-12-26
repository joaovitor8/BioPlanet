'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Segue } from '@/componentes/Segue'
import { voaPara } from '@/globo/vistas'
import { simples } from '@/lib/texto'

export function Lista({ paises }: { paises: [cc: string, nome: string][] }) {
  const rota = useRouter(), [q, setQ] = useState('')
  const acha = (texto: string) => { const s = simples(texto.trim()); return paises.filter(([, nome]) => simples(nome).includes(s)) }
  const achados = acha(q), href = (cc: string) => '/country/' + cc.toLowerCase()
  const digita = (texto: string) => {
    setQ(texto)
    const [primeiro] = acha(texto)
    if (texto.trim() && primeiro) voaPara({ n: 'pais', cc: primeiro[0], longe: true })
  }
  return <>
    <form className="busca" role="search" onSubmit={ev => { ev.preventDefault(); if (q.trim() && achados[0]) rota.push(href(achados[0][0])) }}>
      <input type="search" placeholder="Type a country" aria-label="Filter countries" autoComplete="off" value={q} onChange={ev => digita(ev.target.value)} />
    </form>
    <p className="so-leitor" role="status">{achados.length} countries and territories</p>
    {achados.length ? <ul className="nomes pq">{achados.map(([cc, nome]) => <Segue key={cc} como="li" v={{ n: 'pais', cc, longe: true }}><Link href={href(cc)} prefetch={false}>{nome}</Link></Segue>)}</ul> : <p className="p">No country with that name.</p>}
  </>
}
