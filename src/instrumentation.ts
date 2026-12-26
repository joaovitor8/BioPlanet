import { comRitmo } from './lib/ritmo.ts'

/** Roda antes de o Next trocar o `fetch` pelo dele: assim só conta o que sai para a internet, não o que já estava no cache. */
export function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') globalThis.fetch = comRitmo(globalThis.fetch)
}
