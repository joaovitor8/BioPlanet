'use client'
import { useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { Autores } from '@/componentes/Autores'
import { Cartao } from '@/componentes/Cartao'
import { Segue } from '@/componentes/Segue'
import { useMundo } from '@/componentes/useMundo'
import type { EspecieNoGlobo } from '@/globo/vistas'
import type { Filtro } from '@/lib/fontes/inat'
import type { Pagina } from '@/lib/lista'
import { perto, simples } from '@/lib/texto'
import type { CartaoDados } from '@/lib/tipos'

export type Item = CartaoDados & { globo: EspecieNoGlobo; em: Filtro[] }
const FILTROS: [Filtro, string][] = [['all', 'All'], ['fauna', 'Animals'], ['flora', 'Plants'], ['threatened', 'Threatened']]

let guardadas: Partial<Record<Filtro, Pagina>> = {} // quem volta de uma espécie encontra a lista como deixou

/** O filtro e o nome moram no endereço, para a busca poder ser guardada e compartilhada. */
function anota(filtro: Filtro, nome: string) {
  const p = new URLSearchParams({ ...(filtro !== 'all' && { filter: filtro }), ...(nome && { q: nome }) })
  window.history.replaceState(null, '', '/explore' + (p.size ? '?' + p : ''))
}

export function Grade({ itens, filtro, q = '' }: { itens: Item[]; filtro: Filtro; q?: string }) {
  const [paginas, setPaginas] = useState(guardadas), [busca, setBusca] = useState<{ filtro: Filtro; falhou: boolean } | null>(null)
  const [nome, setNome] = useState(q), campo = useRef<HTMLInputElement>(null), termo = nome.trim(), s = simples(termo)
  const noMundo = filtro !== 'threatened', resposta = useMundo(noMundo ? termo : '', true)

  const tem = (e: CartaoDados) => simples(`${e.nome}\n${e.cientifico}`).includes(s)
  const { itens: vistas, proxima } = paginas[filtro] ?? { itens: [], proxima: 1 }
  const nossas = itens.filter(e => e.em.includes(filtro) && tem(e)), jaNaTela = vistas.filter(tem)
  const achadas = (resposta?.itens ?? []).filter(e => (filtro === 'all' || (filtro === 'flora') === (e.grupo === 'planta')) && ![...nossas, ...jaNaTela].some(x => x.id === e.id))
  const todas: (CartaoDados & { globo?: EspecieNoGlobo })[] = [...nossas, ...jaNaTela, ...achadas], total = todas.length
  if (s) todas.sort((a, b) => perto(a.nome, s) - perto(b.nome, s))
  const falhou = busca?.filtro === filtro && busca.falhou, buscando = !!busca && !busca.falhou

  useEffect(() => { // o navegador limita quantas vezes o endereço pode mudar por minuto: espera a pessoa parar de digitar
    if (termo === q) return
    const t = setTimeout(anota, 350, filtro, termo)
    return () => clearTimeout(t)
  }, [termo, q, filtro])

  const mais = async () => {
    if (buscando) return
    setBusca({ filtro, falhou: false })
    try {
      let vem: Pagina = { itens: [], proxima }
      while (!vem.itens.length && vem.proxima) { // uma página pode vir vazia: em Threatened, só ficam as confirmadas
        const r = await fetch(`/api/especies?filtro=${filtro}&pagina=${vem.proxima}`)
        if (!r.ok) throw new Error(String(r.status))
        vem = await r.json()
      }
      const ja = guardadas[filtro]?.itens ?? []
      guardadas = { ...guardadas, [filtro]: { itens: [...ja, ...vem.itens.filter(e => !ja.some(x => x.id === e.id))], proxima: vem.proxima } }
      setPaginas(guardadas); setBusca(null)
    } catch { setBusca({ filtro, falhou: true }) }
  }

  const procurando = noMundo && termo.length > 1 && !resposta
  const conta = !s ? `${total} species.` : total ? `${total} species with that name.` : procurando ? '' : noMundo ? 'Nothing with that name. Try the scientific name.' : 'No species in this filter has that name.'
  return <>
    <form className="campo" role="search" onSubmit={ev => { ev.preventDefault(); campo.current?.blur() }}>
      <svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="9.5" cy="9.5" r="7" /><path d="m15 15 5.5 5.5" /></svg>
      <input ref={campo} type="search" placeholder="Animal or plant name" aria-label="Search by name" autoComplete="off" maxLength={60} value={nome} onChange={ev => setNome(ev.target.value)}
        onFocus={ev => { if (innerWidth <= 860) ev.target.form!.scrollIntoView() }} /* no celular o teclado cobre metade da tela: o campo sobe para os resultados caberem */ />
      {nome && <button type="button" aria-label="Clear" onClick={() => { setNome(''); campo.current?.focus() }} />}
    </form>
    <div className="filtro" role="group" aria-label="Filters">
      {FILTROS.map(([f, rotulo]) => <button key={f} aria-pressed={f === filtro} onClick={() => anota(f, termo)}>{rotulo}</button>)}
    </div>
    <p className="t"><span role="status">{conta}{procurando && ' Searching the whole world.'}{resposta?.fora && !!s && ' The worldwide search is down. Try again in a few minutes.'}</span>
      {!s && <span className="so-rato"> Hover over {vistas.length ? `the first ${nossas.length}` : 'any of them'} to see where it lives.</span>}</p>
    <div className="grade">
      {todas.map(e => e.globo ? <Segue key={e.id} v={{ n: 'especie', e: e.globo }}><Cartao e={e} termo={s} /></Segue> : <Cartao key={e.id} e={e} termo={s} />)}
    </div>
    <div className="mais">
      {s ? !noMundo && <button className="bt" onClick={() => anota('all', termo)}>Search all species</button> : <>
        {falhou && <p role="alert">Could not load more species right now.</p>}
        {proxima && <button className="bt" aria-disabled={buscando} onClick={mais}>{buscando ? 'Loading species' : falhou ? 'Try again' : 'Show more'}</button>}
      </>}
    </div>
    {total > 0 && <Autores itens={todas} />}
  </>
}

export function GradeDoEndereco({ itens }: { itens: Item[] }) {
  const p = useSearchParams(), pedido = p.get('filter')
  return <Grade itens={itens} filtro={FILTROS.find(([f]) => f === pedido)?.[0] ?? 'all'} q={(p.get('q') ?? '').slice(0, 60)} />
}
