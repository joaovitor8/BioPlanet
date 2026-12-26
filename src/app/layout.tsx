import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import Link from 'next/link'
import { Topo } from '../componentes/Topo'
import { Globo } from '../globo/Globo'
import { eras } from '../lib/dados'
import { SITE } from '../lib/site'
import './estilo.css'

const mona = localFont({ src: './mona.woff2', weight: '200 900', variable: '--mona', declarations: [{ prop: 'font-stretch', value: '75% 125%' }] })

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'BioPlanet', template: '%s | BioPlanet' },
  description: 'Animals and plants from all over the world, on a globe lit by billions of real sightings.'
}
export const viewport: Viewport = { themeColor: '#040a10' }

// Roda antes da primeira pintura: sem ele, quem pediu menos movimento veria a página se mexer por um instante.
const MOVIMENTO = `{let c=matchMedia('(prefers-reduced-motion: reduce)').matches;try{if(localStorage.movimento)c=localStorage.movimento==='nao'}catch{}document.documentElement.classList.toggle('calmo',c)}`
const lidoEm = new Date(eras.lidoEm + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export default function Layout({ children }: LayoutProps<'/'>) {
  return <html lang="en" className={mona.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
    <body>
      <script dangerouslySetInnerHTML={{ __html: MOVIMENTO }} />
      <Globo />
      <Topo />
      <main>{children}</main>
      <footer>
        <div>
          <Link className="logo" href="/"><i />BioPlanet</Link>
          <nav aria-label="Footer"><Link href="/explore">Explore</Link><Link href="/countries">Countries</Link><Link href="/biomes">Biomes</Link><Link href="/sources">Sources</Link></nav>
        </div>
        <small>GBIF records read on {lidoEm}. Earth image: NASA Blue Marble. Photos from iNaturalist under CC BY or CC0.</small>
      </footer>
    </body>
  </html>
}
