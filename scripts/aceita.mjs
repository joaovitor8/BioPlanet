/** Vazio, zero ou queda maior que 20% é sinal de resposta quebrada, não de menos bicho no mundo. */
export const aceita = (antes, depois) => Number.isFinite(depois) && depois > 0 && depois >= antes * .8

/** [nome, antes, depois][] → uma frase para cada número que não passou. */
export const estranhos = pares => pares.filter(([, a, d]) => !aceita(a, d)).map(([nome, a, d]) => `${nome}: era ${a}, veio ${d}`)
