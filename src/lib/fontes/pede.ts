export const DIA = 86400, MES = 2592000

/** A fonte não respondeu direito agora. É diferente de "a fonte não tem esse dado", que vale null. */
export class FonteFora extends Error {}

/** Sem a chave, a fonte conta como fora do ar: nada fica guardado como "não tem" e ela entra sozinha quando a chave chegar. */
export function chave(nome: string): string {
  const k = process.env[nome]
  if (!k) throw new FonteFora(`falta ${nome} no arquivo .env`)
  return k
}

/** `secreto`: o endereço leva a nossa chave, então passa por fora do cache do Next, que o escreveria no registro e no disco. */
type Opcoes = { corpo?: unknown; limite?: number; secreto?: boolean; cabecalho?: Record<string, string> }
const fora = (url: string, motivo: unknown) => new FonteFora(`${new URL(url).host} não respondeu`, { cause: motivo })

async function responde(url: string, validade: number, { corpo, limite = 8000, secreto, cabecalho }: Opcoes): Promise<Response | null> {
  let r: Response
  try {
    r = await fetch(url, {
      ...(secreto ? { next: { internal: true } as object } : { cache: 'force-cache', next: { revalidate: validade } }), signal: AbortSignal.timeout(limite),
      headers: { 'user-agent': 'biodiversity-site/1.0', ...cabecalho, ...(corpo ? { 'content-type': 'application/json' } : {}) },
      ...(corpo ? { method: 'POST', body: JSON.stringify(corpo) } : {})
    })
  } catch (e) { throw fora(url, e) }
  if ([401, 403, 429].includes(r.status) || r.status >= 500) throw fora(url, r.status)
  return r.ok && r.status !== 204 ? r : null
}

export async function pede<T>(url: string, validade: number, o: Opcoes = {}): Promise<T | null> {
  const r = await responde(url, validade, o)
  try { return r && await r.json() } catch (e) { throw fora(url, e) }
}

export async function pedeBytes(url: string, validade: number, o: Opcoes = {}): Promise<Buffer | null> {
  const r = await responde(url, validade, o)
  try { return r && Buffer.from(await r.arrayBuffer()) } catch (e) { throw fora(url, e) }
}

/** Para blocos que podem faltar: a fonte caiu, o bloco some. Erro do nosso código continua aparecendo. */
export const tenta = <T>(p: Promise<T>): Promise<T | null> => p.catch(e => {
  if (!(e instanceof FonteFora)) throw e
  console.warn(e.message)
  return null
})

export async function emLotes<A, B>(itens: A[], juntos: number, fn: (a: A) => Promise<B>): Promise<B[]> {
  const saida: B[] = []
  for (let i = 0; i < itens.length; i += juntos) saida.push(...await Promise.all(itens.slice(i, i + juntos).map(fn)))
  return saida
}
