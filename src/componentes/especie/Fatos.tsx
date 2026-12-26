import type { ReactNode } from 'react'
import { enderecoDe } from '@/lib/dados'
import type { Completa } from '@/lib/completa'
import { fmt, idade, inicial } from '@/lib/texto'
import type { Especie } from '@/lib/tipos'
import { Credito } from '../Credito'

const lista = new Intl.ListFormat('en-GB')
const graus = (de: number, ate: number) => `${String(de).replace('-', '−')} to ${ate} °C`

const Fato = ({ titulo, children, cred }: { titulo: string; children: ReactNode; cred: ReactNode }) => <div><h3>{titulo}</h3>{children}<p className="cred">{cred}</p></div>
const Situacao = ({ itens }: { itens: [string, string][] }) => <ul className="teia">{itens.map(([lugar, situacao]) => <li key={lugar}>{lugar}<b>{situacao}</b></li>)}</ul>

/** Um bloco por fonte que respondeu. A lista oficial de cada região pode discordar da categoria mundial da abertura. */
export function Fatos({ e, c }: { e: Especie; c: Completa }) {
  const { fossil: f, mar: m, genomas: n, cultivo: k } = c, nome = encodeURIComponent(e.cientifico)
  return <>
    {f && <Fato titulo="How long it has existed" cred={<Credito fonte="Paleobiology Database" url={enderecoDe('Paleobiology Database')} />}><p>{f.de === 'genero' ? <>The oldest fossil of the genus <i>{f.nome}</i></> : 'Its oldest fossil'} is {idade(f.min, f.max)} old.</p></Fato>}
    {m && <Fato titulo="At sea" cred={<><Credito rotulo="Temperature" fonte="OBIS" url={enderecoDe('OBIS')} /><Credito rotulo="Marine species" fonte="WoRMS" url={'https://www.marinespecies.org/aphia.php?p=taxlist&tName=' + encodeURIComponent(m.nomeAceito)} /></>}>
      <p>Where it has been recorded, the sea surface is usually {graus(m.de, m.ate)}.{(m.de !== m.comum[0] || m.ate !== m.comum[1]) && ` Most records come from water at ${graus(...m.comum)}.`}</p></Fato>}
    {c.australia && <Fato titulo="In Australia" cred={<Credito rotulo="Official status" fonte="Atlas of Living Australia" url={'https://bie.ala.org.au/species/' + nome} />}><Situacao itens={c.australia} /></Fato>}
    {c.america && <Fato titulo="In North America" cred={<Credito rotulo="Status in each country" fonte="NatureServe" url={enderecoDe('NatureServe')} />}><Situacao itens={c.america} /></Fato>}
    {k && <Fato titulo="How to grow it" cred={<Credito fonte="Perenual" url={enderecoDe('Perenual')} />}><Situacao itens={([['Water', k.rega], ['Light', inicial(lista.format(k.luz))], ['Life cycle', k.ciclo]] as const).flatMap(([n, v]) => v ? [[n, v] as [string, string]] : [])} /></Fato>}
    {n && <Fato titulo="Genome" cred={<Credito fonte="NCBI" url={'https://www.ncbi.nlm.nih.gov/datasets/genome/?taxon=' + nome} />}><p>{n === 1 ? '1 genome has been sequenced.' : `${fmt(n)} genomes have been sequenced.`}</p></Fato>}
  </>
}
