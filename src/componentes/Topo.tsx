'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const PAGINAS = [['/', 'Home'], ['/explore', 'Explore'], ['/countries', 'Countries'], ['/biomes', 'Biomes'], ['/sources', 'Sources']]
const PAI: Record<string, string> = { species: '/explore', country: '/countries', biome: '/biomes' }

export function Topo() {
  const aqui = usePathname(), secao = PAI[aqui.split('/')[1]] ?? aqui
  return <header>
    <div className="ilha">
      <Link className="logo" href="/"><i />BioPlanet</Link>
      <nav aria-label="Pages">{PAGINAS.map(([href, nome]) => <Link key={href} href={href} aria-current={href === secao ? 'page' : undefined}>{nome}</Link>)}</nav>
    </div>
  </header>
}
