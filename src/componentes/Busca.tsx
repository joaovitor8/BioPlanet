'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useState, type KeyboardEvent } from 'react'
import type { buscaLocal } from '../lib/indice'
import { hrefEspecie } from '../lib/rota'
import { Retrato } from './Retrato'
import { useMundo } from './useMundo'

/** Os dados do site respondem na hora; o resto do mundo chega logo abaixo. */
export function Busca() {
  const rota = useRouter(), id = useId()
  const [q, setQ] = useState(''), [aberta, setAberta] = useState(false), [foco, setFoco] = useState(-1)
  const [procura, setProcura] = useState<typeof buscaLocal | null>(null)
  // a lista de nomes só é baixada quando a pessoa vai buscar
  const prepara = () => { if (!procura) import('../lib/indice').then(m => setProcura(() => m.buscaLocal)) }
  const termo = q.trim(), resposta = useMundo(termo), locais = procura?.(q) ?? []
  const doMundo = (resposta?.itens ?? []).map(e => ({ titulo: e.nome, sub: e.cientifico, href: hrefEspecie(e), mini: e.foto?.mini.replace('/medium.', '/square.') }))
  const achados = [...locais, ...doMundo.filter(a => !locais.some(l => l.href === a.href)).slice(0, 8)], mostra = aberta && !!procura && !!termo
  const aviso = resposta?.fora ? 'The worldwide search is down. Try again in a few minutes.' : achados.length ? '' : resposta || termo.length < 2 ? 'Nothing with that name. Try the scientific name.' : 'Searching the whole world'

  useEffect(() => { document.getElementById(`${id}${foco}`)?.scrollIntoView({ block: 'nearest' }) }, [id, foco])
  const limpa = () => { setQ(''); setFoco(-1); setAberta(false) }
  const tecla = (ev: KeyboardEvent) => {
    if (ev.key === 'Escape') limpa()
    else if (ev.key === 'Enter') { ev.preventDefault(); const a = achados[Math.max(foco, 0)]; if (a) { limpa(); rota.push(a.href) } }
    else if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && achados.length) {
      ev.preventDefault(); setAberta(true)
      setFoco(f => ev.key === 'ArrowDown' ? (f + 1) % achados.length : (Math.max(f, 0) - 1 + achados.length) % achados.length)
    }
  }

  return <form className="busca" role="search" onSubmit={ev => ev.preventDefault()} onBlur={ev => { if (!ev.currentTarget.contains(ev.relatedTarget)) setAberta(false) }}>
    <input type="search" placeholder="Try tiger, desert or Kenya" aria-label="Search for a species, country or biome" autoComplete="off" maxLength={60}
      role="combobox" aria-expanded={mostra && !!achados.length} aria-controls={id} aria-autocomplete="list" aria-activedescendant={mostra && foco >= 0 ? `${id}${foco}` : undefined}
      value={q} onFocus={() => { prepara(); setAberta(true) }} onChange={ev => { prepara(); setQ(ev.target.value); setFoco(-1); setAberta(true) }} onKeyDown={tecla} />
    {/* segurar o clique mantém o foco no campo: sem isso a lista some antes de o link abrir */}
    <div className="caixa" hidden={!mostra} onMouseDown={ev => ev.preventDefault()}>
      <ul id={id} role="listbox" aria-label="Results" hidden={!achados.length}>
        {achados.map((a, i) => <li key={a.href} role="none">
          <Link id={`${id}${i}`} role="option" aria-selected={i === foco} tabIndex={-1} className={i === foco ? 'foco' : undefined} href={a.href} prefetch={false} onClick={limpa}>
            {a.mini && <Retrato src={a.mini} alt="" sizes="40px" />}<b>{a.titulo}</b><span>{a.sub}</span>
          </Link>
        </li>)}
      </ul>
      <p className="nada" role="status">{aviso}</p>
    </div>
  </form>
}
