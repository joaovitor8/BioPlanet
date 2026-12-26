import { getImageProps } from 'next/image'
import type { Especie } from '../lib/tipos'

/** O centro redondo dos gráficos: a foto ou, sem ela, a silhueta do grupo. */
export function Miolo({ e, y }: { e: Especie; y: number }) {
  const corte = 'miolo' + -y, vulto = !e.fotos.length, mini = e.fotos[0]?.mini
  const src = mini?.startsWith('/') ? getImageProps({ src: mini, alt: '', width: 120, height: 90 }).props.src : mini // o SVG não escolhe o tamanho sozinho
  return <>
    <clipPath id={corte}><circle cy={y} r="58" /></clipPath>
    {vulto && <circle cy={y} r="58" fill="#16303c" />}
    <image href={vulto ? `/silhuetas/${e.grupo}.svg` : src} {...(vulto ? { x: -38, y: y - 38, width: 76, height: 76, className: 'claro' } : { x: -80, y: y - 60, width: 160, height: 120, preserveAspectRatio: 'xMidYMid slice', clipPath: `url(#${corte})` })} />
  </>
}
