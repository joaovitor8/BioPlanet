import { chave, MES, pede } from './pede.ts'

export type Voz = { som: string; autor: string; licenca: string; link: string }
type Gravacao = { rec: string; type: string; q: string; length: string; file: string; url: string; lic: string }

const segundos = (t: string) => t.split(':').reduce((s, p) => s * 60 + +p, 0)
const licencaDe = (url: string) => { const m = url.match(/licenses\/([a-z-]+)\/([\d.]+)/); return m ? `CC ${m[1].toUpperCase()} ${m[2]}` : null }

/** A melhor gravação de 5 segundos a 1 minuto; canto antes de chamado. Bicho protegido vem sem arquivo. */
export async function voz(cientifico: string): Promise<Voz | null> {
  const [gen, sp] = cientifico.split(' ')
  const r = await pede<{ recordings?: Gravacao[] }>(`https://xeno-canto.org/api/3/recordings?query=${encodeURIComponent(`gen:"=${gen}" sp:"=${sp}"`)}&per_page=100&key=${chave('XENOCANTO_KEY')}`, MES, { secreto: true })
  const ordem = (g: Gravacao) => g.q + (/song/.test(g.type) ? 0 : 1)
  const g = (r?.recordings ?? []).filter(g => g.file && licencaDe(g.lic) && /^[AB]$/.test(g.q) && segundos(g.length) >= 5 && segundos(g.length) <= 60).sort((a, b) => ordem(a).localeCompare(ordem(b)))[0]
  return g ? { som: g.file, autor: g.rec, licenca: licencaDe(g.lic)!, link: g.url } : null
}
