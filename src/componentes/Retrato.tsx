import Image from 'next/image'

/** Foto do site, servida no tamanho em que aparece, ou direto do iNaturalist. A de abertura (`logo`) toma a tela: a do iNaturalist vem no tamanho maior e também é reduzida aqui. Quem define a forma é o CSS em volta. */
export function Retrato({ src, alt, pos, sizes, logo }: { src: string; alt: string; pos?: [number, number]; sizes: string; logo?: boolean }) {
  const p = { alt, width: 1200, height: 900, style: pos && { objectPosition: `${pos[0]}% ${pos[1]}%` }, loading: logo ? 'eager' : 'lazy', fetchPriority: logo ? 'high' : 'auto' } as const
  return src.startsWith('http') && !logo ? <img src={src} {...p} /> : <Image src={src.replace('/large.', '/original.')} sizes={sizes} {...p} />
}
