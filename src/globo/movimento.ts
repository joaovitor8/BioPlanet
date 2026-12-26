'use client'
import { useSyncExternalStore } from 'react'

// O sistema pode pedir menos movimento; o botão da home deixa a pessoa escolher, e a escolha fica guardada.
// A classe é posta em <html> antes da primeira pintura, por um script no layout.
const ouvintes = new Set<() => void>()
const ouve = (fn: () => void) => { ouvintes.add(fn); return () => { ouvintes.delete(fn) } }

export const calmo = () => document.documentElement.classList.contains('calmo')
export function alternaMovimento() {
  const c = document.documentElement.classList.toggle('calmo')
  try { localStorage.movimento = c ? 'nao' : 'sim' } catch { /* navegador sem armazenamento: vale só para esta visita */ }
  ouvintes.forEach(fn => fn())
}
export const useCalmo = () => useSyncExternalStore(ouve, calmo, () => false)
