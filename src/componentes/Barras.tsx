import Link from 'next/link'
import type { CSSProperties } from 'react'

/** Lista com barra de proporção. A largura vai de 0 a 100. */
export function Barras({ itens }: { itens: { nome: string; valor: string; largura: number; href?: string }[] }) {
  return <ul className="anel">{itens.map(({ nome, valor, largura, href }) => {
    const dentro = <>{nome}<b>{valor}</b><i style={{ '--w': `${largura}%` } as CSSProperties} /></>
    return <li key={nome}>{href ? <Link href={href} prefetch={false}>{dentro}</Link> : <span>{dentro}</span>}</li>
  })}</ul>
}
