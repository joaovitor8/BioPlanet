import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { cache, Fragment, ViewTransition, type CSSProperties } from 'react'
import { Credito } from '@/componentes/Credito'
import { Ano } from '@/componentes/especie/Ano'
import { Convivio } from '@/componentes/especie/Convivio'
import { Escuta } from '@/componentes/especie/Escuta'
import { Fatos } from '@/componentes/especie/Fatos'
import { Livros } from '@/componentes/especie/Livros'
import { OutrosNomes } from '@/componentes/especie/OutrosNomes'
import { Risco } from '@/componentes/especie/Risco'
import { Ninho } from '@/componentes/Ninho'
import { Retrato } from '@/componentes/Retrato'
import { Trecho } from '@/globo/Voo'
import { completa } from '@/lib/completa'
import { destaques, enderecoDe, noGlobo, paises, silhuetas } from '@/lib/dados'
import { especie } from '@/lib/especie'
import { frase } from '@/lib/frase'
import { enderecoCerto, hrefEspecie, idDoSlug } from '@/lib/rota'
import { corta, fmt, GRUPOS, MESES } from '@/lib/texto'
import type { Foto, Grupo } from '@/lib/tipos'

export const revalidate = 300
export const generateStaticParams = () => destaques.map(d => ({ slug: `${d.id}-${d.slug}` }))

const acha = cache(especie)
const abre = async (params: PageProps<'/species/[slug]'>['params']) => { const id = idDoSlug((await params).slug); return id ? acha(id) : null }

export async function generateMetadata({ params }: PageProps<'/species/[slug]'>): Promise<Metadata> {
  const e = await abre(params)
  if (!e || 'trocadaPor' in e) return {}
  const description = e.resumo ? corta(e.resumo.texto, 155) : `${e.nome} (${e.cientifico}): photos, where it has been recorded, in which months it is seen and which family it belongs to.`
  return { title: e.nome, description, ...(e.fotos[0] && { openGraph: { title: e.nome, description, images: { url: e.fotos[0].url, alt: e.nome } } }), ...(!e.destaque && { robots: { index: false } }) }
}

const Silhueta = ({ g }: { g: Grupo }) => <Credito rotulo={`${GRUPOS[g].um} silhouette`} fonte="PhyloPic" url={silhuetas[g].link} autor={silhuetas[g].autor} licenca={silhuetas[g].licenca} />
const CreditoFoto = ({ f }: { f: Foto }) => <Credito fonte="iNaturalist" url={f.link} autor={f.autor} licenca={f.licenca} />

export default async function PaginaEspecie({ params }: PageProps<'/species/[slug]'>) {
  const e = await abre(params)
  if (!e) notFound()
  if ('trocadaPor' in e) redirect('/species/' + e.trocadaPor)
  if (!enderecoCerto((await params).slug, e)) redirect(hrefEspecie(e)) // nunca permanente: o navegador guardaria um nome que pode mudar

  const c = await completa(e), resumo = frase(e, c), v = { n: 'especie', e: noGlobo(e) } as const
  const [capa, ...outras] = e.fotos, gbif = 'https://www.gbif.org/species/' + e.gbif
  const aqui = destaques.findIndex(d => d.id === e.id), proxima = destaques[((aqui < 0 ? e.id : aqui) + 5) % destaques.length] // 5 e 36 não têm divisor comum: de uma em uma, passa por todas
  const letras = { '--n': e.nome.length, '--l': Math.max(...e.nome.split(/[\s-]/).map(p => p.length)) } as CSSProperties
  const convive = !!c.convivio && c.convivio.come.length + (e.planta ? 0 : c.convivio.comido.length) > 0

  return <div className={e.planta ? 'especie flora' : 'especie'}>
    <Trecho className="abertura" v={v}>
      <ViewTransition name={`foto-${e.id}`} share={{ abre: 'abre', segue: 'segue', default: 'foto' }} default="none">
        <div className={'tela' + (capa ? '' : ' vulto')} style={capa && { backgroundImage: `url("${capa.mini}")` }}>{capa ? <Retrato src={capa.url} alt={`${e.nome}, photo by ${capa.autor}`} pos={capa.pos} sizes="100vw" logo /> : <img src={`/silhuetas/${e.grupo}.svg`} alt="" />}</div>
      </ViewTransition>
      <div className="letreiro" style={letras}>
        <p className="cred">{capa ? <CreditoFoto f={capa} /> : <Silhueta g={e.grupo} />}</p>
        <h1>{e.nome}</h1>
        <div className="ficha">
          {e.nome !== e.cientifico && <p className="latim">{e.cientifico}</p>}
          {e.resumo && <p className="p">{corta(e.resumo.texto, 200)}{e.resumo.url && <small> <Credito rotulo="Text" fonte="Wikipedia" url={e.resumo.url} licenca="CC BY-SA" /></small>}</p>}
          {e.risco && <Risco r={e.risco} url={gbif} />}
        </div>
      </div>
    </Trecho>

    {resumo.length > 0 && <section className="solo toca frase"><p>{resumo.map(([texto, fato, trecho], i) => <Fragment key={i}>{texto}{fato && <a href={'#' + trecho}>{fato}</a>}</Fragment>)}</p></section>}

    {e.registros && <Trecho className="dobra longa" id="where" v={v}><div className="col">
      <h2>{e.paisesRevisados ? 'Where it lives' : 'Where it has been recorded'}</h2>
      <ul className="nomes uma">{e.paises.slice(0, 6).map(([cc, n]) => <li key={cc}><Link href={`/country/${cc.toLowerCase()}`} prefetch={false}>{paises[cc].nome}<small>{fmt(n)}</small></Link></li>)}</ul>
      <p className="cred">Each dot is a square of about 20 km with at least one record. <Credito fonte="GBIF" url={gbif} /></p>
    </div></Trecho>}

    {outras.length > 0 && <section className="solo toca" aria-label="More photos">
      {[outras.slice(0, 2), outras.slice(2, 4)].filter(l => l.length).map((l, k) => <div key={k} className="galeria" style={{ '--s': l.reduce((s, f) => s + (f.razao ?? 1.4), 0) } as CSSProperties}>
        {l.map(f => <figure key={f.url} style={{ '--r': f.razao ?? 1.4 } as CSSProperties}><div><Retrato src={f.url} alt={`${e.nome}, photo by ${f.autor}`} sizes="(max-width: 860px) 92vw, 60vw" /></div><figcaption className="cred"><CreditoFoto f={f} /></figcaption></figure>)}
      </div>)}
    </section>}

    {(c.voz || c.avistada) && <Escuta e={e} c={c} />}

    {(e.meses || convive) && <section className="sec solo toca"><div className="dois alto">
      {e.meses && <div id="year"><h2>Most seen in {MESES[e.meses.indexOf(Math.max(...e.meses))]}</h2><Ano meses={e.meses} /><p className="cred"><Credito fonte="GBIF" url={gbif} /></p></div>}
      {convive && <Convivio e={e} c={c} />}
    </div></section>}

    <section className="sec solo toca" id="origin"><div className="dois">
      {e.linhagem.length > 0 && <div><Ninho e={e} /><p className="cred centro">
        {!!c.grupos?.length && <>Also part of {new Intl.ListFormat('en-GB').format(c.grupos.slice(0, 8))}. </>}
        <Credito fonte="iNaturalist" url={'https://www.inaturalist.org/taxa/' + e.id} />{!!c.grupos?.length && <Credito rotulo="Other groups" fonte="Open Tree of Life" url={enderecoDe('Open Tree of Life')} />}</p></div>}
      <div className="fatos"><h2>Origin and relatives</h2><Fatos e={e} c={c} /><OutrosNomes e={e} c={c} /></div>
    </div></section>

    {c.livros && <Livros e={e} livros={c.livros} />}

    <div className="solo toca"><Link className="proxima" href={hrefEspecie(proxima)} transitionTypes={['segue']}>
      <ViewTransition name={`foto-${proxima.id}`} share={{ segue: 'segue', default: 'foto' }} default="none"><div><Retrato src={proxima.fotos[0].url} alt="" pos={proxima.fotos[0].pos} sizes="100vw" /></div></ViewTransition>
      <p>Up next<b>{proxima.nome}</b></p>
    </Link></div>
  </div>
}
