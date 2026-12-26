# BioPlanet: documento de design do site

Data: 23/12/2026. Situação: aguardando aprovação.
Base visual: protótipo Órbita, em `propostas/orbita.html` (hoje só no histórico do Git, commit `f38a22c`), com a home aprovada em 23/12/2026.

## 1. Para que serve

Um site em português que reúne as APIs gratuitas de fauna e flora e mostra a vida na Terra a partir de um globo em 3D. A pessoa chega, vê o planeta aceso pela vida e desce até uma espécie, um país ou um bioma.

**O que você pediu**
- Reunir as APIs gratuitas de fauna e flora em um site feito em Next.js.
- Um conjunto de páginas, não uma página só.
- Visual premium, sem cara de template de IA.
- A direção Órbita, com a home nova.

**O que seria um fracasso, mesmo funcionando**
- Parecer um painel de dados ou um template.
- A home depender de uma API lenta e abrir vazia.
- Mostrar foto sem permissão de uso, ou dado errado com cara de certo.

## 2. O que entra e o que fica de fora

**Entra**
- As páginas do protótipo: Início, Explorar, Espécie, Países, País, Biomas, Bioma e Fontes.
- Busca por qualquer espécie do mundo, não só pelas 36 do protótipo.
- As 20 fontes que abrem sem cadastro, cada uma com um papel visível (seção 6).
- Celular, tablet, computador e monitor grande.

**Fica de fora desta versão**
- Login, favoritos, comentários e envio de fotos.
- Banco de dados e painel de administração.
- Versão em outros idiomas.
- As propostas Atlas e Cinema.
- As 5 fontes que pedem chave (seção 10).

## 3. Caminhos considerados

| Caminho | A favor | Contra |
|---|---|---|
| **A. Tudo ao vivo.** Cada página pergunta às APIs na hora. | Dados sempre novos. | A home fica refém de APIs que levam de 0,3 a 3 segundos, e uma queda delas derruba o site. |
| **B. Tudo pronto.** Um script baixa um catálogo fechado e o site só mostra isso. | O mais rápido e estável. | A busca só acha o que foi baixado, e o site deixa de reunir as APIs de verdade. |
| **C. Misto (recomendado).** Home, países, biomas e 36 espécies em destaque vêm prontos. Qualquer outra espécie é buscada ao vivo e guardada. | Home instantânea, busca no mundo todo, sem banco de dados. | A primeira visita a uma espécie nova espera as APIs: de 1 a 2 segundos nos meus testes. |

Este documento segue o caminho C.

## 4. Páginas

| Endereço | O que mostra | De onde vêm os dados |
|---|---|---|
| `/` | A descida: órbita, entrada no planeta, céu, terra, debaixo da terra e, por dentro de uma ametista, os caminhos para espécies, países e biomas. | Prontos |
| `/explorar` | Busca, filtros (Tudo, Fauna, Flora, Ameaçadas, Do Brasil) e grade de espécies. Abre com as 36 em destaque e continua com as mais registradas do mundo, 24 por vez, no botão "Mostrar mais". | Prontos + ao vivo |
| `/especie/41970-onca-pintada` | Detalhada na seção 5. O número é o código no iNaturalist e é ele que vale; o nome só deixa o endereço legível. | 36 prontas, o resto ao vivo |
| `/paises` | Lista dos 237 países e territórios, com filtro. | Prontos |
| `/pais/br` | Números, terreno por bioma, grupos registrados e as espécies mais registradas ali. | Prontos + ao vivo |
| `/biomas` | Os 14 biomas do mundo e os 6 do Brasil. | Prontos |
| `/bioma/savana-tropical` | Área, países e espécies em destaque daquele bioma. | Prontos |
| `/fontes` | As 25 fontes: o que cada uma entrega e onde aparece no site. | Prontos |

O globo é um só e fica atrás de todas as páginas. Ao trocar de página ele não recarrega: gira até o próximo lugar, como no protótipo.

**Busca.** Países, biomas e destaques aparecem na hora. As espécies do mundo entram logo abaixo, a partir de 2 letras. Sem resultado, a mensagem sugere tentar o nome científico.

**Limite conhecido.** As páginas de bioma mostram só espécies em destaque, porque nenhuma das APIs filtra espécies por bioma.

## 5. Página de espécie

Na ordem, e só aparece o bloco que tiver dado:

1. **Abertura:** nome, foto, resumo e grau de ameaça.
2. **Onde foi registrada:** pontos no globo, total de registros e principais países.
3. **Quando aparece:** registros por mês.
4. **Mais fotos.**
5. **Com quem convive:** o que come, quem a come, quem a poliniza.
6. **De qual família é:** do reino até a espécie, com a silhueta do grupo.
7. **Há quanto tempo existe:** idade do fóssil mais antigo da espécie. Se não houver, a do gênero, dizendo que é do gênero.
8. **No mar:** temperatura da água onde vive, só para espécies marinhas.
9. **No Brasil, na Austrália ou na América do Norte:** situação oficial naquela região.
10. **Outros nomes e outras bases:** nomes científicos antigos, quantos genomas já foram sequenciados e links.
11. **Continue a viagem:** seis espécies em destaque.

## 6. O papel de cada fonte

Testei as 20 fontes sem cadastro em 23/12/2026. Todas responderam, mas a busca do Wikimedia Commons depois recusou 2 de 3 pedidos por excesso de uso.

| Fonte | O que faz no site |
|---|---|
| iNaturalist | Busca, nomes em português, fotos, listas por país e por grupo |
| GBIF | Pontos no globo, totais, meses, países e categoria de ameaça |
| Wikipédia | Resumo em português |
| Wikidata | Liga os códigos de uma base aos das outras; nome reserva em português |
| GloBI | Com quem convive |
| Catalogue of Life | Outros nomes científicos |
| Open Tree of Life | Grupos intermediários da família |
| PhyloPic | Silhueta do grupo |
| Paleobiology Database | Idade dos fósseis |
| NCBI | Quantos genomas já foram sequenciados |
| OBIS | Temperatura da água onde a espécie marinha vive |
| WoRMS | Confirma se a espécie é marinha e o nome aceito |
| Flora e Funga do Brasil | Se a planta é nativa, se só existe no Brasil e em quais biomas ocorre |
| Atlas of Living Australia | Situação em cada estado da Austrália |
| NatureServe | Situação na América do Norte |
| Wikimedia Commons | Só um link para a galeria da espécie, pelo motivo acima |
| Encyclopedia of Life | Só um link: o conteúdo aberto quase não tem texto em português |
| RESOLVE | Mapa dos 14 biomas |
| IBGE | Mapa dos 6 biomas do Brasil |
| NASA GIBS | Imagem da Terra e das nuvens |

As três últimas entram uma vez, na preparação dos dados. O site não as consulta a cada visita.

## 7. Regras dos dados

**Nomes em português.** No teste com as 36 espécies, o iNaturalist não tinha nome em português para 4 delas. Sem indicar o Brasil, ele também chama a onça-pintada de "Jaguar". A ordem é:
1. Nome revisado à mão, para as 36 em destaque.
2. iNaturalist, com preferência pelo Brasil.
3. Wikidata em português, se for diferente do nome científico.
4. Nome científico.

**Fotos.** Só entram fotos com licença CC0 ou CC BY, sempre com o autor. A foto principal do iNaturalist quase nunca serve: era livre em apenas 5 das 36. Por isso o site procura a observação mais votada com licença livre. Sem foto livre, a espécie aparece com a silhueta do grupo.

Nas grades, as fotos vêm em lote, e não uma por uma. No teste, 3 pedidos acharam foto livre para 23 ou 24 das 24 espécies de cada página.

**Créditos.** Todo bloco diz de qual fonte veio, com link. O texto da Wikipédia exige isso pela licença dele. Para as silhuetas vale a mesma regra das fotos.

**Ligação das 36 em destaque.** Os códigos de cada base ficam em uma tabela revisada à mão. O Wikidata não ligou uma delas ao iNaturalist.

**Listas ao vivo.** Só entram espécies: híbridos e grupos maiores ficam de fora. Nas páginas de país e no filtro "Do Brasil", saem as que o iNaturalist marca como trazidas de fora. Pedir só as marcadas como nativas não serve: no teste, isso tirou leão, zebra e girafa do Quênia. Uma ou outra espécie trazida de fora ainda pode escapar.

**Ameaçadas.** Vale a categoria da Lista Vermelha que o GBIF repassa: Vulnerável, Em perigo ou Criticamente em perigo. O iNaturalist faz a primeira seleção e o GBIF confirma, porque o iNaturalist atrasa: no teste, 1 de 12 já tinha saído da lista.

**Onde vive.** Registro não é o mesmo que ser nativa: há bicho de zoológico e planta de jardim. Nas 36 em destaque o site diz "Onde vive", porque a lista de países foi revisada. Nas outras, diz "Onde foi registrada".

**Ligação entre bases.** O nome científico liga o iNaturalist ao GBIF. Se o GBIF disser que o nome é um sinônimo, o site usa o nome aceito. Se não achar nome idêntico, os blocos dele não aparecem. É melhor faltar do que mostrar o bicho errado.

**Validade.** Nomes, textos e fotos ficam guardados por 30 dias; números, por 1 dia. Os dados prontos são refeitos quando você rodar o script de preparação.

**Quando uma fonte cai.**
- O site usa a última resposta guardada.
- Sem resposta guardada, o bloco some e o resto da página continua.
- Se cair o iNaturalist em uma espécie nova, a página explica e oferece tentar de novo.
- Uma falha nunca fica guardada por mais de 5 minutos.

## 8. Como é montado

- **Next.js 16 e React 19**, com TypeScript, na raiz do projeto, com o código em `src/`.
- **CSS próprio**, trazido do protótipo. Sem biblioteca de componentes: é ela que dá cara de template.
- **Globo em WebGL**, trazido do protótipo. Sem biblioteca 3D: ele já funciona e fica mais leve.
- **Dados prontos** em arquivos do projeto, gerados por um comando (`npm run dados`). Os scripts que fizeram os dados do protótipo estão no histórico do Git, em `propostas/scripts/` (commit `f38a22c`).
- **Dados ao vivo** pedidos pelo servidor do site, nunca pelo navegador. Assim a resposta é guardada uma vez para todos. As fotos vão direto do iNaturalist para o navegador. O mapa de pontos de cada espécie também passa pelo servidor, que o converte para o formato que o globo já lê.
- **Um arquivo por fonte**, que devolve sempre o mesmo formato. Se uma API mudar, só um arquivo muda.
- **Banco de dados em JSON**, em `DB/`, desde 24/12/2026. Só `src/lib/banco.ts` lê e grava.

**Limite de uso.** No fórum do iNaturalist, o ritmo recomendado é de uns 60 pedidos por minuto, mas há relatos de recusa já nesse ritmo. O site mira em 30. Não consegui abrir a página oficial das regras; ela precisa ser lida antes de ir ao ar. Para respeitar:
- a busca espera a pessoa parar de digitar;
- as respostas ficam guardadas;
- robôs de busca só entram nas 36 espécies em destaque.

## 9. Qualidade

- **Movimento:** segue a preferência do sistema, com o botão "Ligar movimento" da home. A escolha fica guardada.
- **Acesso:** tudo funciona pelo teclado, contraste AA, botões de pelo menos 44 px no celular, textos alternativos nas fotos.
- **Velocidade:** a home aparece em até 2,5 segundos em um celular comum no 4G, medido com o Lighthouse. As texturas grandes só carregam no computador e depois da abertura.
- **Sem WebGL:** uma imagem da Terra entra no lugar do globo.
- **Google e redes sociais:** título e descrição em cada página. Ao compartilhar uma espécie aparece a foto dela; nas outras páginas, uma imagem do globo.
- **Endereço que não existe:** página de erro em português, com a busca.
- **Navegadores:** versões atuais de Chrome, Edge, Firefox e Safari. No iPhone eu não consigo testar; preciso que você abra lá.
- **Testes:** um para cada regra da seção 7, com respostas reais gravadas, e uma passada automática nas páginas em 400, 700, 1440 e 2560 px.

As páginas internas seguem o protótipo, com o mesmo cuidado de acabamento da home. Você revisa no fim da etapa 2.

## 10. Etapas

Cada etapa termina com algo que você abre e avalia.

1. **Home:** projeto, globo e home aprovada rodando em Next.js com dados prontos.
2. **Páginas internas:** Explorar, Espécie, País, Bioma e Fontes, com busca no mundo todo usando iNaturalist, GBIF, Wikipédia, Wikidata e PhyloPic. A página de espécie sai com os blocos 1 a 4, 6 e 11.
3. **Fontes restantes:** os blocos 5 e 7 a 10 da página de espécie, e os grupos intermediários no bloco 6. As 36 em destaque já mostram o bloco 5 desde a etapa 2.
4. **No ar:** publicação na internet, só com o seu sim.
5. **Fontes com chave (opcional):** Lista Vermelha da IUCN, eBird, xeno-canto (cantos de aves), Biodiversity Heritage Library e Perenual. Você cria as contas gratuitas e guarda as chaves; eu ligo cada uma.

## 11. O que depende de você

1. **O site vai ganhar dinheiro, com anúncios ou vendas?** Considerei que não. Se for, três coisas mudam:
   - a categoria de ameaça da IUCN pede autorização para uso comercial;
   - parte dos registros do GBIF também não permite;
   - o plano gratuito da Vercel é só para uso pessoal.
2. **Conta de hospedagem e domínio**, só na etapa 4.

## 12. Decisões que tomei por você

- Endereços em português, com o código do iNaturalist na espécie.
- Fungos ficam de fora das listas, porque o site é de fauna e flora.
- A pasta passa a ter histórico de versões (git), só no seu computador, para dar para voltar atrás.
- Hospedagem sugerida: Vercel, que é de quem faz o Next.js.
