/** "Photo: Ana, CC BY" ou "Source: GBIF". Todo bloco diz de onde veio, com link. */
export function Credito({ rotulo, fonte, url, autor, licenca }: { rotulo?: string; fonte: string; url: string; autor?: string; licenca?: string }) {
  return <span>{rotulo ?? (autor ? 'Photo' : 'Source')}: <a href={url} target="_blank" rel="noreferrer">{autor ?? fonte}</a>{licenca && `, ${licenca}`}{autor && `, ${fonte}`}. </span>
}
