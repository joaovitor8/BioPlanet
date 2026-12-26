// npm run banco: enche DB/ com o que o site já tem e completa as 36 espécies nas APIs. O que as visitas guardaram fica.
// `semeia` também roda no fim de `npm run dados`, para o banco não ficar com números velhos.
import { grava, le } from '../src/lib/banco.ts'
import { completa } from '../src/lib/completa.ts'
import { biomas, destaques, eras, paises } from '../src/lib/dados.ts'
import { emLotes } from '../src/lib/fontes/pede.ts'

export function semeia() {
  const de = (fonte, dado, dia = eras.lidoEm) => ({ fonte, lidoEm: new Date(dia + 'T12:00:00Z').toISOString(), dado })
  const especie = d => [d.id, {
    taxon: de('iNaturalist', { id: d.id, cientifico: d.cientifico, nome: d.nome, posto: 'species', ativo: true, trocadoPor: null, reino: d.planta ? 'Plantae' : 'Animalia', grupo: d.grupo, linhagem: d.linhagem, fotos: [] }),
    fotos: de('iNaturalist', d.fotos), resumo: de('Site text', d.resumo), ligacao: de('Wikidata', d.ligacao), gbif: de('GBIF', d.gbif), risco: de('GBIF', d.risco),
    numeros: de('GBIF', { registros: d.registros, meses: d.meses, paises: d.paises }), nativaDe: de('Reviewed by hand', d.nativaDe),
    biomas: de('RESOLVE Ecoregions', d.biomas), convivio: de('GloBI', d.convivio)
  }]
  grava('animal', Object.fromEntries(destaques.filter(d => !d.planta).map(especie)))
  grava('planta', Object.fromEntries(destaques.filter(d => d.planta).map(especie)))
  grava('pais', Object.fromEntries(Object.entries(paises).map(([cc, p]) => [cc, { ficha: de('GBIF', p) }])))
  grava('bioma', Object.fromEntries(biomas.map(b => [b.slug, { ficha: de('RESOLVE Ecoregions', b) }])))
}

if (import.meta.main) {
  semeia()
  await emLotes(destaques, 4, completa) // só pede o que ainda falta
  const faltas = ['animal', 'planta'].flatMap(a => Object.values(le(a)).flatMap(r => Object.values(r))).filter(b => !b.lidoEm).map(b => b.fonte)
  console.log(faltas.length ? `Fora do ar agora: ${[...new Set(faltas)].join(', ')}. Rode de novo mais tarde.` : 'Banco completo.')
}
