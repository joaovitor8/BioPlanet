// npm run dados: relê no GBIF os números das 36 espécies e dos países.
// Mapas, contornos, textos e categoria de ameaça não mudam aqui. Se algo vier estranho, não grava nada.
import { readFileSync, writeFileSync } from 'node:fs'
import { numeros } from '../src/lib/fontes/gbif.ts'
import { DIA, emLotes, FonteFora, pede } from '../src/lib/fontes/pede.ts'
import { estranhos } from './aceita.mjs'

const arquivo = nome => new URL(`../src/dados/${nome}.json`, import.meta.url)
const le = nome => JSON.parse(readFileSync(arquivo(nome), 'utf8')), grava = (nome, o) => writeFileSync(arquivo(nome), JSON.stringify(o, null, 1) + '\n')
const busca = q => pede('https://api.gbif.org/v1/occurrence/search?limit=0&' + q, DIA, { limite: 60000 })
const destaques = le('destaques'), paises = le('paises'), eras = le('eras'), pares = []

async function rele() {
  const porPais = async reino => Object.fromEntries((await busca(`kingdomKey=${reino}&occurrenceStatus=PRESENT&facet=country&facetLimit=300`)).facets[0].counts.map(c => [c.name, c.count]))
  const [fauna, flora, especies] = await Promise.all([
    porPais(1), porPais(6), emLotes(destaques, 6, d => numeros(d.gbif))
  ])
  destaques.forEach((d, i) => {
    const n = especies[i], soma = l => l?.reduce((s, x) => s + x, 0)
    const onde = n?.paises.filter(([cc]) => paises[cc] && (!d.paisesRevisados || d.nativaDe.includes(cc))), nativos = onde?.slice(0, 12)
    pares.push([d.nome, d.registros, n?.registros], [d.nome + ', meses', soma(d.meses), soma(n?.meses)], [d.nome + ', países', soma(d.paises.map(p => p[1])), soma(nativos?.map(p => p[1]))])
    Object.assign(d, { registros: n?.registros, meses: n?.meses, paises: nativos, ...(!d.paisesRevisados && { totalPaises: onde?.length }) })
  })
  for (const [cc, p] of Object.entries(paises)) {
    pares.push([p.nome + ', fauna', p.fauna, fauna[cc]], [p.nome + ', flora', p.flora, flora[cc]])
    Object.assign(p, { fauna: fauna[cc], flora: flora[cc] })
  }
  eras.lidoEm = new Date().toISOString().slice(0, 10)
}

try {
  await rele()
  // uma queda grande pode ser verdadeira: depois de conferir a lista, `npm run dados -- --mesmo-assim` só recusa vazio e zero
  const ruins = estranhos(process.argv.includes('--mesmo-assim') ? pares.map(([nome, , depois]) => [nome, 1, depois]) : pares)
  if (ruins.length) { console.error(`Nada foi gravado. ${ruins.length} de ${pares.length} números vieram estranhos:\n${ruins.join('\n')}`); process.exitCode = 1 }
  else { grava('destaques', destaques); grava('paises', paises); grava('eras', eras); (await import('./banco.mjs')).semeia(); console.log(`${pares.length} números atualizados em ${eras.lidoEm}.`) }
} catch (e) {
  if (!(e instanceof FonteFora)) throw e
  console.error(`Nada foi gravado: ${e.message} (${e.cause?.message ?? e.cause}). Tente de novo mais tarde.`); process.exitCode = 1
}
