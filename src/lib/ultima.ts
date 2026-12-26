/** Só o pedido mais novo responde; os que ficaram para trás viram undefined, tenham dado certo ou não. */
export function ultimaVence<T>(): (p: Promise<T>) => Promise<T | undefined> {
  let atual = 0
  return async p => {
    const eu = ++atual
    try { const r = await p; return eu === atual ? r : undefined } catch (e) { if (eu === atual) throw e }
  }
}
