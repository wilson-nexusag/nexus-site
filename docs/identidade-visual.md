# Identidade visual da Nexus

Marca: **nexusag** (Nexus Agência). O símbolo fica à esquerda do nome "nexusag" (o "x" é uma letra normal; "ag" na cor de destaque).

## Logo

| Arquivo | Uso |
|---|---|
| `brand/logo/logotipo-colorido-claro.svg` | **Oficial.** Letras brancas, para fundo escuro (usado no site) |
| `brand/logo/logotipo-colorido-escuro.svg` | **Oficial.** Letras navy, para fundo claro |
| `brand/logo/logo-completo-claro.png` / `logo-completo-escuro.png` | Logo completa: símbolo ao lado de "nexusag" (letras claras / letras navy). Usada na página `/bio` (cópias menores em `site/brand/`) |
| `brand/logo/logo-fundo-claro.png` / `logo-fundo-escuro.png` | Referência apenas (não usar no site): o logo atual sobre fundo claro e escuro |

Cópias usadas pelo site ficam em `site/brand/`. O símbolo isolado está desenhado em SVG direto no HTML das páginas (estilo em `site/css/simbolo.css`) e o favicon é `site/favicon.svg`.

A imagem de prévia dos links (WhatsApp, Instagram, LinkedIn...) é `site/og.jpg`: 1200×630, o `logotipo-colorido-claro.svg` sobre o grafite com um quadro do fundo Alcance (o mesmo da página /bio), ligada pelas tags `og:image` no `<head>` de todas as páginas. Se a logo mudar, gere a imagem de novo a partir do SVG.

### Anatomia do símbolo
- Um "X" central com furo no meio, ligado por linhas a 4 nós nas pontas.
- Dois anéis concêntricos finos em volta.
- Quatro pontos coloridos: roxo no topo, lilás à esquerda, laranja à direita, verde embaixo.
- Ideia: conexão, rede, várias frentes ligadas num centro (o nome "nexus" significa ligação).

## Cores

Valores oficiais vindos dos SVGs (as variações de 1 ou 2 pontos em relação aos PNGs de referência são compressão). Os tokens estão em `site/css/base.css`.

| SVG oficial | Hex |
|---|---|
| Navy | `#1E1240` |
| Roxo | `#6D3DF2` |
| Roxo médio | `#8A5CFF` |
| Lilás | `#B79CFF` |
| Laranja | `#FF8A3D` |
| Verde (fundo escuro) | `#3FBF7F` |
| Verde (fundo claro) | `#15803D` |

Tabela original, extraída dos JPGs:

| Token | Hex | Onde aparece no logo | Uso sugerido no site |
|---|---|---|---|
| `--navy` | `#1E1240` | Fundo da versão escura, letras na versão clara | Fundo principal (site escuro), texto em fundo claro |
| `--roxo` | `#6D3EF0` | "ag" na versão clara | Cor de destaque principal, botões, links |
| `--roxo-medio` | `#8A5CFD` | Ponto do topo do símbolo | Hover, gradientes, detalhes |
| `--lilas` | `#B69CFE` | "ag" na versão escura, ponto da esquerda | Destaque sobre fundo navy |
| `--laranja` | `#FE8A3D` | Ponto da direita | Acento pontual (chamar atenção, CTA secundário) |
| `--verde` | `#3FBE80` | Ponto de baixo (versão escura) | Acento pontual sobre fundo escuro |
| `--verde-escuro` | `#157E3D` | Ponto de baixo (versão clara) | Acento pontual sobre fundo claro |
| `--cinza-anel` | `#BEBCC6` | Anéis do símbolo | Linhas finas, divisórias, texto secundário |
| `--branco` | `#FFFFFF` | Letras na versão escura | Texto sobre navy |

## Temas claro e escuro

O site tem dois temas. O visitante troca pelo botão do cabeçalho (disco meio cheio) e a escolha fica salva no navegador; na primeira visita vale a preferência do sistema. Os tokens dos dois temas estão em `site/css/base.css`: componentes usam sempre os tokens semânticos (`--fundo`, `--texto`, `--destaque`, `--tinta-rgb`...), nunca branco ou preto fixos.

| Papel | Escuro "grafite" | Claro "papel" |
|---|---|---|
| Fundo | grafite quente `#181817` (preto a 90% sobre o papel) | papel quente `#F3EEE4` |
| Texto | papel `#F4F0E8` | navy `#1E1240` |
| Palavra de destaque (itálico) | laranja `#FF8A3D` | roxo `#6D3DF2` |
| Texto de apoio acima dos títulos | verde `#3FBF7F` | verde escuro `#15803D` |
| Botão principal | laranja com texto navy | laranja com texto navy |

- A seção `.secao-clara` é a seção invertida: papel no tema escuro, grafite no tema claro. Ela vira uma folha com cantos arredondados e margem fina. Use para intercalar contraste (na Início: "Feito para as marcas de hoje" e "Como trabalhamos"; FAQ em Serviços; "O que nos move" em Sobre).
- Blocos com `data-tema="escuro"` (chamadas) ficam escuros nos dois temas, sobre o degradê vivo das quatro cores.
- O fundo escuro é grafite, não navy (2026-12): com navy o site inteiro ficava roxo e as cores do símbolo perdiam força. O navy continua sendo a cor das letras no tema claro.
- **Tom por seção (só no tema escuro):** `data-tom="verde|roxo|laranja"` na `<section>` tinge o grafite, bem de leve, com uma cor do símbolo (verde `#141C18`, roxo `#1B1724`, laranja `#201813`). As bordas de cima e de baixo voltam ao grafite, então a cor muda ao rolar sem faixa dura. Alterne os tons ao longo da página, deixe seções neutras entre eles e use o roxo uma vez só por página. As regras ficam em `site/css/base.css`.
- O logo troca sozinho: `.so-escuro` mostra a versão de letras claras e `.so-claro` a de letras navy.

Regras de uso:
- As quatro cores do símbolo trabalham juntas: roxo e lilás nas luzes e gráficos, **laranja** como cor de ação e destaque (botões, letreiro, palavras em itálico no escuro), **verde** como cor de apoio (textos acima dos títulos, anel de resultados, sinais da malha).
- Quando as quatro aparecem juntas, seguem a posição do símbolo: roxo em cima, laranja à direita, verde embaixo, lilás à esquerda.
- Laranja e verde nunca viram "bolinha de status" (proibido em [regras-de-conteudo.md](regras-de-conteudo.md)).

## Tipografia

- Logotipo: grotesca pesada para "nexus" e um peso mais leve com "g" de dois andares para "ag". Fonte original desconhecida.
- **Fontes oficiais da marca (as mesmas do catálogo da Nexus), definidas pelo dono em 2026-12-08.** Substituíram Newsreader + Hanken Grotesk.
- **Títulos: Bricolage Grotesque**, peso 800 (`--peso-titulo`), entreletra apertada.
- **Palavras de destaque nos títulos:** só a cor de destaque, sem itálico (a Bricolage não tem itálico, e o catálogo destaca só pela cor).
- **Subtítulos e parágrafos: Plus Jakarta Sans.**
- **Títulos de seção (`.apoio`): Geist Mono** entre chaves, 1.95rem, lilás `#b79cfd` nos dois temas (ex.: `{Serviços}`). Em teste desde 2026-12-20, por pedido do dono.
- As fontes são servidas pelo próprio site (arquivos variáveis do Fontsource em `site/fonts/`), sem Google Fonts.

## Estilo geral
- Fundos animados próprios, sem o "orbe de luz" genérico:
  - **Curvas de nível** (`site/js/luz.js`, modo contornos) na capa e nos topos: um mapa de dados que se move devagar, tingido pelas quatro cores nas posições do símbolo. As curvas desviam do cursor.
  - **Malha viva** (mesmo shader, modo malha) nas chamadas e na citação: degradê das quatro cores sobre o grafite.
  - **Alcance** (`site/js/alcance.js` + `site/css/fundo-alcance.css`) nas seções de conteúdo: ondas de alcance saem dos quatro pontos do símbolo (nas posições dele), como uma campanha se espalhando. Pontinhos de público acendem na cor da onda que passa e os alcançados próximos se ligam por linhas finas. Perto do cursor o público também acende. Substituiu a malha quadriculada (2026-12).
- **Troca de página "Maré"** (`site/js/transicao.js` + `site/css/transicao.css`): ao clicar num link interno, uma cortina da cor do fundo sobe com a borda em curva suave (marcada por uma sombra macia e um fio fino nas cores do símbolo, na ordem lilás, roxo, laranja e verde), que se achata ao cobrir a tela, enquanto o conteúdo desliza um pouco para cima e esmaece. Com a tela coberta, quatro luzes fracas acendem nas posições do símbolo e o nome da página de destino sobe letra por letra no meio. Na página nova a cortina continua subindo, com a curva na borda de trás, e o conteúdo novo sobe até o lugar. Desligada com movimento reduzido; um link pode pular a transição com `data-sem-transicao` ou trocar o nome mostrado com `data-transicao="..."`.
- **Tela de carregamento** (`site/js/carregando.js` + `site/css/carregando.css`): só na primeira abertura do site na aba (ou chegando de outro site) e ao atualizar a página; nas trocas por link entra a Maré. O símbolo se monta no meio da tela (anéis, X girando até o lugar, ligações saindo dos nós, os quatro pontos acendendo na ordem do símbolo) sobre as mesmas quatro luzes fracas da Maré. Enquanto a página carrega, uma onda de alcance sai de cada ponto, um por vez, e o anel de fora fecha na cor de destaque conforme o progresso. Quando a página termina de carregar (mínimo de 1,9 s, máximo de 7 s), o símbolo se recolhe e a tela sobe com a borda em curva e o fio nas cores do símbolo, e o conteúdo sobe até o lugar. Tem trilha sonora sincronizada com a montagem, gerada pelo navegador (Web Audio, sem arquivo, em `criarSom` no fim do `carregando.js`): acorde de ré que abre com as luzes, sopro enquanto o X gira, toque grave nos nós, brilho nas ligações, uma nota de piano elétrico por ponto em arpejo (ré, fá sustenido, lá, mi), ecos baixos nas ondas e, na saída, sopro que sobe com a tela e uma nota grave, tudo com eco suave. Só toca se o navegador já permitir som; como a tela aparece na primeira abertura e ao atualizar a página, momentos em que o navegador costuma bloquear (testado no Chrome, mesmo depois de clicar e apertar F5), na maioria das vezes ela começa em silêncio. Se a pessoa clicar, tocar ou apertar uma tecla enquanto a tela ainda está no ar, o gesto libera o som e a trilha entra dali em diante, pulando o que já passou (o acorde abre em pelo menos 0,6 s, sem estalo). O som nunca toca depois que a tela sai, fora de hora. Com movimento reduzido, o símbolo aparece parado, a tela só esmaece e não há som.
- Letreiro em faixa laranja inclinada.
- Grão sutil sobre o site inteiro (multiplicado no tema claro), vidro fosco no menu.
- O print de formulário enviado como referência usa **Poppins**, que está na lista proibida. Desse print aproveitamos só a estrutura dos campos.

## Tom de voz
- Provisório: direto, próximo e confiante. Frases curtas, sem jargão de marketing. Fala "você" com o cliente.
- O conceito central é **conexão** (nexus = ligação): juntar marca, site, tráfego e conteúdo num só plano.
- [preencher: validar com a agência]
