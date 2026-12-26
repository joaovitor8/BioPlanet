'use client'
import { useLinkStatus } from 'next/link'

/** Um anel em volta da foto enquanto a página da espécie é montada: a primeira visita pode levar uns segundos. */
export function Espera() {
  return <i className="espera" data-ligada={useLinkStatus().pending || undefined} />
}
