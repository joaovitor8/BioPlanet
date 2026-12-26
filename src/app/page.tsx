import { Capa } from '../componentes/home/Capa'
import { Descida } from '../componentes/home/Descida'
import { eras } from '../lib/dados'

export default function Inicio() {
  return <>
    <Capa cortes={eras.cortes} />
    <Descida />
  </>
}
