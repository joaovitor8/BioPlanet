# BioPlanet: decisões tomadas na construção

Onde o site saiu diferente do plano, por quê, e o que custa se a decisão estiver errada. De 23 a 24/12/2026.

## Antes de começar

- git init em main com um commit do que já existia, plano em branch própria — sem um commit base não há branch — custo: nenhum
- parar no fim de cada etapa (o plano aprovado manda), embora a skill diga para seguir direto — o usuário avalia cada etapa — custo: uma espera

## Tarefa 1

- Gibraltar saiu do teste — não existe entre os 237 países do mapa do protótipo — custo: nenhum
- Antártida sem código do iNaturalist — os 4 códigos do Wikidata não existem mais lá — custo: página sem espécies ao vivo
- vicunha = 1624576 (Lama vicugna), Wikidata aponta para ficha inativa — custo: link errado se o iNat voltar atrás
- geo.json sem os contornos dos 14 biomas (1 MB) — o globo não os usa — custo: nenhum
- Foto ganhou `link` (observação de origem) e autor real nas CC0 — o crédito pede fonte com link — custo: nenhum
- girafa mantém 42157 e o nome Girafa, embora o iNat a tenha dividido em 4 espécies e duas fotos sejam das outras — o GBIF ainda junta todas — custo: fotos 2 e 3 são de parentes próximas

## Tarefa 2

- `monta` recebe também um `toque` (tocar país, apontar, medir) — o motor não pode importar o Next — custo: nenhum
- página não encontrada sem busca por enquanto; a busca nasce na Tarefa 3 e entra ali — custo: nenhum
- véu da capa com raio 72% (era 90%) — tirava uma emenda horizontal visível, já presente no protótipo — custo: capa um pouco menos escura no alto
- ícone da aba (icon.svg) criado — o navegador pede e dava 404 — custo: nenhum

## Tarefa 3

- ordem dos biomas em `lib/polo.ts`, não em `lib/indice.ts` — senão o navegador baixaria as 36 fichas para desenhar o arco — custo: nenhum
- fotos locais por `next/image` (serve no tamanho da tela) — o plano instalou `sharp` para isso — custo: na hospedagem, conta na cota de imagens
- passada por cena em `testes/navegador/passeio.mjs` e uso real em `testes/navegador/uso.mjs`, em vez de tudo no `confere.mjs` — cada um termina em menos de 1 minuto — custo: nenhum
- volta à home sem recarregar testada só na Tarefa 8 — hoje toda outra rota é "não existe" e o Next recarrega — custo: defeito ali só apareceria na etapa 2
- crédito das fotos ganhou link para a observação — custo: nenhum

## Tarefa 4

- queda do globo testada em `testes/navegador/globo.mjs`, não no `confere.mjs` — roda em paralelo, 17 s — custo: nenhum
- sem globo, somem os botões Fauna/Flora e a frase "Arraste o globo" — não fariam nada — custo: nenhum
- texturas por createImageBitmap e programa da placa compilado em paralelo — travava 1,2 a 1,8 s no celular simulado, agora 0,6 s — custo: nenhum
- ajustes para celular baixo (véu, arco, botão) além do protótipo — texto ficava ilegível em 360 px — custo: nenhum

## Tarefa 5

- iNaturalist pela API v2, com lista de campos, em vez da v1 — as fotos de 24 espécies pesavam 34 MB na v1 e 154 KB na v2 (o cache do Next recusa resposta acima de 2 MB) — custo: se a v2 mudar, um arquivo muda
- limite oficial lido na documentação da API (teto de 100 por minuto, pedem até 60 e 10 mil por dia); a meta de 30 fica — custo: nenhum
- foto da ficha sem nome de autor é descartada; na observação vale o nome de quem registrou — "sempre com autor" — custo: algumas fotos CC0 a menos
- nome do Wikidata = primeiro rótulo pt-br ou pt diferente do científico — em pt-br a canela-de-ema vinha em latim — custo: nenhum

## Tarefa 6

- `pedeBytes` ao lado de `pede` — o mapa do GBIF é imagem, não JSON — custo: nenhum
- na espécie ao vivo entram até 7 fotos e 12 países — o plano não dava número; 12 é o das 36 — custo: nenhum

## Tarefa 7

- até 5 fotos por espécie ao vivo (eram 7) — a página mostra a de abertura e dois pares — custo: nenhum
- foto com mais de 4 comentários na observação vai para o fim da fila — a mais votada do leão mostrava um impala de costas — custo: a escolha da foto continua automática e às vezes sai um recorte ruim
- `hrefEspecie` mudou de lib/dados para lib/rota — quem só precisa do endereço não deve carregar os JSON — custo: nenhum
- `corta` em lib/texto encurta resumo da Wikipédia no fim de uma frase — o plano pedia "resumo" sem dizer tamanho — custo: nenhum
- `Barras` fica para a Task 9, onde é usada; `Espera` (anel no cartão enquanto a página monta) e `Miolo` (centro dos dois gráficos) entraram — a primeira visita leva de 1 a 3 s — custo: dois arquivos pequenos
- link de crédito dentro de legenda não precisa de 44 px na conferência (já valia para parágrafo) — é link no meio do texto — custo: nenhum

## Tarefa 8

- `Segue` feito aqui, não na Task 9 — Explorar já precisa dele — custo: nenhum
- GBIF fora em Ameaçadas dá 503 com "Tentar de novo", em vez de lista vazia — sem confirmação nada entra, e vazio pareceria "acabou" — custo: um pedido que falhe derruba a página de 24 até tentar de novo
- GBIF de 12 em 12 (plano: 6) — a primeira visita a Ameaçadas leva uns 10 s, 4 deles do iNaturalist — custo: rajada maior no GBIF
- a lista já buscada fica na memória da aba — sem isso o Voltar perdia a rolagem — custo: some ao recarregar
- `Autores` recolhido no fim da grade — foto pequena não tem espaço para legenda, e a licença pede o autor — custo: um arquivo pequeno
- Enter abre o primeiro resultado, que no jequitibá é o branco, não o rosa — a ordem é a do iNaturalist e muda — custo: nenhum

## Tarefa 9

- `proxy.ts` passa endereço com maiúscula para minúscula (plano: desvio dentro da página) — em Windows e Mac o desvio de /pais/BR ficava guardado com o mesmo nome de /pais/br e a página entrava em círculo — custo: um arquivo, que só roda em endereço com maiúscula
- `Luas` (faixa de espécies com título e autores) em país, bioma e espécie — três cópias iguais — custo: nenhum
- links para país com `prefetch={false}` — montar um país chama o iNaturalist — custo: a primeira visita leva de 2 a 4 s

## Tarefa 10

- `npm run dados -- --mesmo-assim` aceita queda grande conferida à mão, mas nunca vazio nem zero — a primeira leitura parou em 9 países, com queda verdadeira — custo: quem usar sem ler a lista pode gravar um número errado
- fauna e flora dos países contam só presença — os números antigos somavam 33,7 milhões de "procurei e não achei" na Noruega, por exemplo — custo: nenhum; os totais por era seguem com tudo, como o GBIF mostra
- o teste do total de hoje virou regra (cresce a cada era, passa de 3,5 bilhões) — o número exato muda a cada `npm run dados` — custo: nenhum
- endereço do site em `lib/site.ts`, usado também no layout — custo: nenhum

## Tarefa 11

- GloBI pedido com `number_of_studies` e `interaction_type` (plano: só o nome) — sem isso cada nome vem uma vez e não há frequência; e "eats" inclui carrapato e verme, que saem — custo: nenhum
- cada bloco novo busca os próprios dados no servidor (`componentes/especie/`), com `Tambem` separado — os blocos carregam ao mesmo tempo e somem sozinhos — custo: nenhum
- "É comida de" avisa que pode incluir filhotes e restos — o GloBI registra leopardo comendo leão — custo: nenhum
- mostra só os 8 grupos maiores mais próximos — a lista inteira passa de 20 nomes em latim — custo: nenhum

## Tarefa 12

- `fossil` recebe também se é planta — a figueira Ficus herdaria a idade do caramujo Ficus, e a amoreira Morus a do atobá — custo: nenhum
- "A faixa com mais registros vai de 10 a 15 °C" (plano: "A maioria dos registros fica entre…") — na jubarte são 23% dos registros, não a maioria — custo: nenhum
- nota do NatureServe por época ("N5B,N5N") vale quando é igual nas duas — sem isso quase nenhuma ave migratória apareceria — custo: nenhum
- idade menor que 1 milhão sai em mil anos — "0,0 milhões" não diz nada — custo: nenhum
- blocos 7, 8 e 9 dividem uma seção em duas colunas — cada um tem uma ou duas frases — custo: nenhum

## Tarefa 13

- fotos do site servidas em AVIF (`next.config.ts`) e miniatura do centro dos gráficos no tamanho em que aparece — a página de espécie levava 2,6 a 2,8 s no celular simulado, agora 1,9 s — custo: a primeira pessoa a abrir uma foto espera cerca de 0,5 s a mais
- crédito dos fósseis leva à página inicial do Paleobiology Database — a ficha por espécie dá 403 até no navegador — custo: a pessoa procura a espécie lá

## Revisão final

- desvio de endereço temporário (o plano pedia permanente) — o nome vem de fontes que mudam — custo: buscadores demoram mais a trocar um endereço antigo
- o ser humano fica fora do site — as fotos são de pessoas e os nomes antigos são racistas — custo: quem buscar "humano" não acha
- limite de pedidos ao iNaturalist fica para a publicação — a proteção certa depende da hospedagem — custo: publicar sem ela pode fazer o iNaturalist bloquear o site
- resposta ruim com código de sucesso fica guardada até 30 dias — não aconteceu em nenhuma das 553 respostas olhadas — custo: um bloco some de uma página até lá
- contagens estranhas do GBIF por país (isópode no Nepal) ficam — é o registro como a fonte publica, com link — custo: um número estranho na tela
- nomes em português discutíveis do iNaturalist ficam — corrigir um a um não acaba — custo: um nome que ninguém usa
- cabeçalho X-Powered-By fica — não muda nada para quem visita — custo: nenhum

### Corrigido depois da revisão

- figueira descrita como espécie marinha — "mesmo nome em outro reino não serve" RED→GREEN (também em ALA e NatureServe), suite 85/85
- "Vive em águas de…" trocado por temperatura da superfície do mar onde foi registrada — texto, conferido em jubarte, isópode-gigante e pato-real
- "Mostrar mais" falhando com o iNaturalist lento — "a contagem do iNaturalist leva até 9 s" RED→GREEN, suite 85/85
- Wikidata parado atrasava a página em 16 s — "o Wikidata é perguntado uma vez, com espera curta" RED→GREEN, suite 85/85
- lista sem fotos guardada 1 hora no navegador — "lista sem as fotos não fica guardada" RED→GREEN, suite 85/85
- desvio permanente podia prender o navegador em círculo quando o nome muda — "nome em português que vem e vai" RED→GREEN, suite 85/85
- espécie dividida em várias abria uma delas ao acaso — "ficha dividida em várias espécies" RED→GREEN, suite 85/85
- página do ser humano — "o ser humano não tem página" RED→GREEN, suite 85/85
- duas fotos da girafa eram de espécies irmãs — "todo destaque tem fotos" RED→GREEN, suite 85/85
- README dizia que a conferência mede contraste — não mede (quem mede é o Lighthouse)

### Fica para depois

- ao montar o site, o NCBI recusa parte dos 36 pedidos simultâneos; a linha de genomas dessas páginas aparece na primeira visita depois de 5 minutos
- "genomas já sequenciados" conta montagens; pode haver mais de uma do mesmo animal
- a página de erro da espécie sempre culpa o iNaturalist, mesmo se o defeito for nosso
- planta nativa sem informação de endemismo sairia como "também existe em outros países" (nenhum caso em 12 testadas)
- NatureServe aceita sinônimo; um nome antigo dividido entre espécies pode trazer a situação da outra
- crédito CC BY sem link para o texto da licença (o link leva à foto, onde a licença aparece)
- 2 de 7.690 fotos têm "direitos reservados" em outra língua junto do nome do autor
- sem SITE_URL, o mapa do site e as imagens de compartilhamento apontam para localhost

## Medidas e o que não foi testado

- medida: Lighthouse celular home 83, LCP 0,8 s; espécie 72-74, LCP 1,9 s; acessibilidade 100 nas duas. A travada de 1,4 a 2 s do Lighthouse vem de desenhar o globo sem placa de vídeo; com placa e CPU 4x mais lenta a maior tarefa é de 0,24 s
- medida: quatro provas de queda ok; teclado da home à espécie em 16 Tabs; 19 rotas em 400 e 1440 e 12 em 700 e 2560 sem problema
- não testado: iPhone, Safari, Firefox (não instalado), celular de verdade; fichas do GBIF, iNaturalist, EOL e Catalogue of Life recusam robôs, então o destino desses links não foi aberto

## Página de espécie, pesquisa, rodapé e banco (24/12/2026)

- espécie no desenho A, escolhido por ele: foto na tela toda, nome gigante, frase com os fatos, fotos, meses, convívio e origem
- rodapé simples, a pedido dele ("não gostei de nenhum footer, faça algo simples mesmo"): uma linha de links e uma de créditos
- a foto de abertura é a primeira deitada entre as cinco primeiras — em pé, a tela larga cortaria quase tudo — custo: às vezes não é a foto preferida do iNaturalist
- quatro arquivos bastam (animal, planta, país, bioma) — os pontos do mapa ficam fora porque são imagens do GBIF, e a lista de Explorar muda a cada filtro — custo: esses dois continuam vindo da internet
- banco em JSON por enquanto, como ele pediu; a troca fica em `lib/banco.ts` — custo: não serve em hospedagem sem disco nem com dois servidores gravando
- "Mostrar mais" e o mapa não usam o banco; a pesquisa mostra primeiro o que está salvo

## Página inicial, partes do meio (25/12/2026)

- "Cada luz é um encontro" e "Escolha onde pousar" saíram e voltaram no mesmo dia: ele recusou todas as trocas (frase com perguntas, mergulho no mar, jogo, vozes, jardim) e pediu "desfaça tudo, volte do jeito que tava antes"
- "Quem vive aqui embaixo" ficou com o mural, opção B, que ele mesmo escolheu; os biomas nunca mudaram
- conferir sempre em 2530x1260, o tamanho da janela dele, e em 1258x1249, o painel do aplicativo
- depois ele pediu a troca com o conceito pronto: a abertura "Cada luz é um encontro" fica, os cinco animais e "Escolha onde pousar" saem, e no lugar entra uma descida que segue a rolagem: planeta, céu, terra, debaixo da terra. Biomas e mural iguais
- as imagens da descida são renderizadas no Blender (`site/scripts/descida`) e movidas só com `transform` e `opacity`; nuvem ao vivo em WebGL ficou de fora porque o monitor dele está ligado na placa de vídeo fraca
- o parágrafo da abertura mudou: dizia "Estas são cinco das luzes", e as cinco saíram
- a descida segue a rolagem mesmo com o Windows sem animações: quem move é a pessoa, nada anda sozinho
- para refazer uma imagem: `blender -b --factory-startup -P chao.py -- saida largura amostras` (o mesmo para `vale.py` e `nuvens.py`, com as opções no topo de cada arquivo) e depois `python monta.py pasta-dos-renders`

## Home só com a descida (25/12/2026)

Ele gostou da descida e pediu para tirar da home os biomas e o mural. Os dois saíram; cópia em `docs/guardado/home-2026-12-25/`. A home é capa, descida e um final com links.

Depois ele pediu "deixe tudo na mesma textura, use como referência o planeta terra que está no projeto". A descida inteira passou a acontecer na divisa entre o dia e a noite, com as regras de `site/globo/sombra.ts`: relevo com cara de foto, sombra azul quase preta, atmosfera azul, luz dourada para bicho e verde para planta.

- **Cenas:** nuvens vistas do espaço, mar de nuvens com o nascer do sol da capa, vale, ipê e raízes, saúvas, fósseis e, no fim, a ametista por dentro, com os três caminhos do site.
- **Bichos:** o grifo plana no céu, três araras cruzam o vale. Seis nomes levam à página da espécie.
- **Medidor:** `altitude` e `dizAltura` em `site/lib/descida.ts`. Debaixo da terra a fundura é real, porque a parede tem 8 m de largura na imagem. No céu é aproximada.
- **Imagens:** `site/scripts/descida/*.py` no Blender (uma por vez, a RTX tem 8 GB) e depois `python monta.py pasta-dos-renders`, que põe o brilho das luzes e grava em `site/public/descida`. Larguras usadas: nuvens 1400, mar, vale e caverna 2880, terra 2560.
- **Globo de perto:** cada quadrado do dado vira um ponto de luz redondo. As texturas detalhadas só são enviadas com a página parada, porque chegavam no meio da descida e travavam.
- **Fluidez** em 2530x1260 na placa AMD: 60 quadros por segundo da segunda descida em diante. Na primeira, dois ou três engasgos de cerca de 0,1 s, quando as imagens grandes aparecem pela primeira vez. Preparar as imagens antes não mudou nada, então ficou de fora.

## Fontes com chave (26/12/2026)

- xeno-canto, Biodiversity Heritage Library, eBird e Perenual ligadas; a IUCN deu erro no cadastro e ficou para depois, a pedido dele
- fonte sem chave ou com chave recusada conta como fora do ar, para o banco não guardar "não tem" por 30 dias
- Perenual: só os campos usados são guardados, porque a resposta traz a chave dentro; o plano grátis só abre as fichas 1 a 3000 — custo: quase nenhuma das 36 tem cultivo
- eBird: só pontos públicos, porque o resto pode ser a casa de alguém; fica fora do banco, com validade de 1 dia
- gravuras só de livros de até 1900, por segurança de direitos autorais — custo: algumas espécies ficam sem

## Limpeza das pastas (26/12/2026)

- `propostas/` (protótipo, 40 MB) saiu: o site não usava nada dela. Para ver de novo: `git restore --source f38a22c -- propostas`
- `scripts/importa.mjs` só lia o protótipo e foi para `docs/guardado/`, com as partes antigas da home
- os testes que abrem o Chrome ficam em `site/testes/navegador/`; os `etapa3a` e `etapa3b` ganharam nome pelo assunto
- `docs/superpowers/` virou `docs/desenho.md` e `docs/plano.md`. O plano é histórico: os caminhos dentro dele são os da época

## Site em inglês e sem foco no Brasil (26/12/2026)

Pedido dele: "tire o foco do Brasil, quero que seja algo amplo e universal, e passe o site para o inglês".

- textos, endereços e dados do banco em inglês; código e documentos seguem em português. Os endereços antigos não desviam, porque o site nunca foi publicado
- nove das 36 espécies em destaque eram muito locais e deram lugar a papagaio-do-mar, macaco-japonês, lince-euroasiático, kea, saguaro, dragoeiro-de-socotra, carvalho-inglês, ervilha-do-deserto e samambaia-prateada — custo: as fotos delas vêm direto do iNaturalist, não estão no projeto
- lobo-cinzento, panda, ornitorrinco e flor-cadáver foram testados e saíram: a base soma os dingos aos lobos, e os outros tinham só uma foto livre ou fotos ruins
- saíram os seis biomas do Brasil, o filtro "Do Brasil", o bloco do Brasil na página do país e as fontes Flora e Funga do Brasil e IBGE. Ficam 23 fontes; a IUCN ainda não está ligada
- o Brasil segue como um país entre os 237, e a onça segue em destaque
- a capa e a descida começam sobre a Ásia; a imagem parada e a de compartilhamento foram refeitas com essa vista
- os desenhos da descida não mudaram: seguem com arara, tatu, ipê e saúva, que são da América do Sul
- nomes que o iNaturalist não tem em inglês vêm do Wikidata; se ele também não tiver, fica o científico
- a página espera os livros antigos por no máximo 3 s; a BHL levava até 15 s e segurava a primeira visita. Se ela demorar, o bloco aparece na visita seguinte
- a pedido dele, a descida ficou sem os títulos e frases de céu, terra e subsolo; ficam a abertura, os nomes dos bichos, o medidor e o final com os botões
- a pedido dele, saíram também o medidor de altura da descida e, na capa, o contador de registros com a linha do tempo; as luzes ainda acendem em quatro passos ao abrir
- as fontes que levam a chave no endereço (BHL, xeno-canto e Perenual) passam por fora do cache do Next, que escrevia o endereço no registro e no disco; o banco já guarda as respostas. O eBird recebe a chave no cabeçalho
- `lib/ritmo.ts` segura os pedidos ao iNaturalist em 60 por minuto e 10 mil por dia, o que ele pede; a pessoa espera até 8 s pela vez, depois vê o aviso de tentar de novo. A conta é por servidor e zera ao reiniciar

## Uma pasta só (26/12/2026)

- a pasta `site/` acabou: o projeto é a raiz, com o código em `src/`. Os caminhos citados acima são os da época
- saíram o plano de construção e o importador do protótipo (versões quase iguais no histórico do Git) e os totais por época, que só o contador da capa usava. As partes antigas da home viraram `docs/home-antiga.zip`, porque não estão em nenhum commit
