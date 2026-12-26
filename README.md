# BioPlanet

Site que reúne APIs gratuitas de fauna e flora do mundo todo em volta de um globo. O que o visitante vê (textos, endereços e dados) é em inglês; código, comentários e documentos são em português.

## Pastas

| Pasta | O que tem |
|---|---|
| `src/app/` | páginas, endereços de `api/` e `estilo.css` |
| `src/componentes/` | peças das páginas; `home/` e `especie/` são só dessas páginas |
| `src/globo/` | o globo em WebGL e os voos da câmera |
| `src/lib/` | regras e textos; `lib/fontes/` tem um arquivo por API, `lib/banco.ts` lê e grava o banco e `lib/ritmo.ts` segura os pedidos ao iNaturalist |
| `src/dados/` | dados fixos: 36 espécies em destaque, países, biomas e lista de fontes |
| `DB/` | banco de dados em JSON, que cresce com as visitas |
| `public/` | imagens: `globo/`, `descida/`, `fotos/` e `silhuetas/` |
| `scripts/` | comandos de dados; `descida/` faz as imagens da home no Blender |
| `testes/` | testes sem internet; `navegador/` abre o site no Chrome e `gravado/` guarda respostas das APIs |
| `docs/` | `desenho.md`, `decisoes.md` e `home-antiga.zip`, com partes antigas da home que o site não usa |

Tudo abaixo roda na raiz do projeto, com Node 24 ou mais novo.

## Rodar

```
npm install
npm run build
npm start
```

Abre em http://localhost:4180. Para editar vendo as mudanças, use `npm run dev`.

`SITE_URL` é o endereço do site no ar. Defina antes do `npm run build`: o mapa do site e as imagens de compartilhamento usam esse valor.

## Chaves

Quatro fontes pedem uma chave grátis. Elas ficam em `.env`, que nunca vai para o Git:

```
XENOCANTO_KEY=
BHL_KEY=
EBIRD_KEY=
PERENUAL_KEY=
```

Sem uma delas o site funciona e só o bloco daquela fonte some. Quando a chave chega, reinicie o site e o bloco entra na próxima visita. As gravações do xeno-canto e a chave do eBird só valem para uso não comercial.

## Atualizar os números

`npm run dados` relê no GBIF os números das 36 espécies em destaque e dos países. Se algum número vier vazio, zerado ou mais de 20% menor, nada é gravado e a lista do que estranhou aparece. Se a queda for verdadeira, `npm run dados -- --mesmo-assim` grava. Depois, `npm run build`.

O resto se atualiza sozinho a cada 30 dias, quando a página é visitada (veja Banco de dados).

## Banco de dados

Tudo o que o site lê das fontes sobre uma espécie, um país ou um bioma fica salvo em `DB/`, em quatro arquivos: `animal.json`, `planta.json`, `pais.json` e `bioma.json`. Cada um é um objeto: a chave é o número da espécie no iNaturalist, a sigla do país ou o nome do bioma. Dentro dela, cada assunto guarda de que fonte veio, quando foi lido e o dado.

- Na primeira visita a uma página, o site pergunta às fontes e salva. Nas seguintes, lê do arquivo. Depois de 30 dias, pergunta de novo.
- Se uma fonte não responder, o site usa o que já estava salvo. Se não houver nada salvo, o assunto fica com `lidoEm: null` e é pedido de novo na próxima leitura.
- `npm run banco` preenche de uma vez as 36 espécies em destaque, os países e os biomas. Pode rodar quantas vezes quiser: só pede o que falta ou venceu.
- `BANCO` troca a pasta. Sem ela, vale `DB`.

A busca procura primeiro no banco e depois no iNaturalist. Um arquivo com defeito não é apagado nem sobrescrito: o site avisa no terminal e segue sem ele.

Os arquivos servem para um só servidor com disco próprio. Hospedagens sem disco permanente (a Vercel, por exemplo) perdem o que for gravado; lá é preciso um banco de verdade. Só `src/lib/banco.ts` lê e grava, então a troca é nesse arquivo.

## Testar

- `npm test`: regras e leitura das fontes, com respostas gravadas. Não usa a internet.
- `node testes/navegador/confere.mjs 400 1440 --rotas /,/countries,/sources`: abre o site no Chrome e procura erro, texto cortado e botão pequeno. O site precisa estar no ar.
- `node testes/navegador/uso.mjs`: usa o site como uma pessoa usaria.
- `node testes/navegador/globo.mjs`: vê o que acontece no celular, sem WebGL e quando a placa de vídeo cai.
- `node testes/navegador/passeio.mjs pasta 400 1440`: fotografa cada cena da home.
- `node testes/grava.mjs`: refaz as respostas gravadas.

Para ver o site com uma fonte fora do ar, escreva parte do endereço dela em `testes/.fora` (por exemplo, `gbif.org`) e abra com `testes/derruba.mjs`. No PowerShell:

```powershell
$env:NODE_OPTIONS = "--import ./testes/derruba.mjs"; npm start
```

Apagar a linha conserta a fonte. As páginas se recuperam em até 5 minutos, na visita seguinte.
