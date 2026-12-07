# Estrutura do site

## Páginas

| Página | URL |
|---|---|
| Início | `/` |
| Sobre nós | `/sobre` |
| Serviços | `/servicos` |
| Projetos | `/projetos` |
| Contato | `/contato` |

## Início
Uma prévia de todas as páginas, mais objetiva:
- **Hero:** logotipo nexusag em tamanho de tela com um anel 3D dos modelos de site girando em volta (`site/css/anel-modelos.css`, `site/js/anel.js`). Gira sozinho, acelera com a rolagem, pode ser arrastado e inclina com o mouse; clicar numa capa abre o modelo. Na base, a proposta da agência e o CTA. Referência: draper.framer.website.
- **Sobre nós (resumo):** texto curto e imagem, com link para `/sobre`.
- **Serviços (resumo):** títulos e subtítulos dos 6 serviços, com link para `/servicos`.
- **Criação e desenvolvimento:** vitrine de modelos em duas faixas que passam devagar, a de cima para a esquerda e a de baixo para a direita, com o nome do modelo e o nicho (`site/css/vitrine-modelos.css`).
- **Projetos (resumo):** vitrine criativa dos sites criados, com link para `/projetos`.
- **Contato:** o formulário.

## Sobre nós
Referência: Crevix `/about`. Textos e imagens: história, números reais, missão/visão/valores e time (se houver).

## Serviços
Referência: Crevix `/service`.
- **Capa:** hélice 3D de criativos do Instagram (posts quadrados 1:1 de `site/criativos/`, incluindo os posts de exemplo da Nexus `nexus-*.jpg`, exportados de `criativos/png/`), adaptada do "Vortex Helix" de rovellestudio.framer.website. Texto da capa (título da página e botão para a lista) à esquerda, espiral no meio, títulos dos posts à direita; no celular, texto em cima e títulos embaixo. Cada post se curva numa espiral presa na tela; a rolagem gira a espiral e o verso aparece borrado atrás. Na frente, os carrosséis passam as telas sozinhos; o clique abre o post em tela cheia. Só posts de imagem (cards, carrosséis e posts para o feed): os motions ficam fora da espiral, que precisa ser leve. Dá para arrastar e usar as setas. Sem JS, os posts viram uma grade. Estilo em `site/css/helice-criativos.css`, comportamento em `site/js/helice.js` (a espiral é desenhada em WebGL2 num único canvas, duas chamadas à GPU por quadro; se o navegador não tiver WebGL2, por exemplo com a aceleração de hardware desligada, ela é desenhada em Canvas 2D; o modo usado fica em `data-render` no trilho).
- Os 6 serviços com título e subtítulo.
- **Criação e desenvolvimento:** roda com os 13 segmentos do portfólio de modelos (portfolio-modelos.web.app), cada capa abre o segmento. A roda fica presa no centro da tela e a rolagem da página gira os modelos; depois do último, a página segue.
- FAQ (acordeão).
- Formulário.

## Projetos
Referência: Crevix `/project`.
- **Capa** com o rastro de criativos que segue o mouse (`site/js/trilha.js`, `site/css/trilha-criativos.css`).
- **Identidade visual:** um cartão claro por marca, empilhados ao rolar, com nome, layouts do kit, três recortes da prancha e o botão que amplia a prancha inteira (`site/css/identidade-visual.css`, pranchas em `site/identidade/`). As marcas são fictícias, modelos de portfólio; a página mostra 6, cada uma num `<article class="kit">` de `site/projetos/index.html`.
- **Criativos:** túnel 3D em tela cheia; a rolagem atravessa o túnel e os criativos da Início passam em volta do nome da seção (`site/css/tunel-criativos.css`, `site/js/tunel.js`). O túnel só segura a rolagem quando ocupa a maior parte da tela e se encaixa nela; nas pontas a página segue.
- **Criação e desenvolvimento:** a mesma vitrine de sites da Início (`site/css/vitrine-modelos.css`).
- Exibição criativa: nada de grade genérica de cards.

## Contato
Formulário com os campos:
- Nome
- WhatsApp
- Empresa ou projeto
- Tipo de serviço

## Formulário (comum a Início, Serviços e Contato)
O destino fica vazio por enquanto: o backend será configurado depois (ver [deploy.md](deploy.md)).

## Animações e padrões adaptados das referências
| Padrão | De onde veio | Onde está |
|---|---|---|
| Luz animada no fundo da capa | Crevix (vídeo na capa) | `site/css/fundo-luz.css` + `site/js/luz.js` (shader próprio, não usamos o vídeo deles) |
| Rolagem suave com inércia | Crevix (Framer) | Lenis, em `site/js/motion.js` |
| Entrada de baixo para cima com desfoque (0,6 a 1,1s) | Crevix (parâmetros extraídos do HTML) | `[data-revelar]` em `global.css` |
| Cartão grande que cresce ao rolar | Crevix ("Showreel") | Manifesto na Início, `[data-escala]` |
| Menu de vidro fosco flutuante, texto que rola no hover | Crevix | `site/css/cabecalho.css` |
| Botões com preenchimento que sobe e efeito magnético | Novo | `.botao` + `[data-magnetico]` |
| Processo em cartões claros | Crevix | `site/css/processo.css` (ordem pela trilha de nós, sem números) |
| FAQ em duas colunas de cartões claros | Crevix | `site/css/faq.css` |
| Chamada final com fundo animado | Crevix | `site/css/chamada.css` |
| Logo gigante no rodapé | Crevix | `site/css/rodape.css` |
| Título revelado palavra por palavra | Crevix (todas as páginas) | atributo `data-palavras` (`site/js/motion.js`) |
| Lista de serviços com prévia que segue o cursor | Crevix `/service` | `site/css/lista-servicos.css` |
| Letreiro rolante | Kontra (logos) | `site/css/letreiro.css`, com o "X" do símbolo como separador |
| Faixa horizontal arrastável | Kontra (processo) | `site/css/processo.css` |
| Cartões empilhados ao rolar | Crevix `/project` | `site/css/identidade-visual.css` |
| Mosaico com filtro por categoria | Crevix `/project` | fora do site atual |
| FAQ em acordeão | Crevix e Kontra | `site/css/faq.css` (sem numeração) |
| Roda de modelos (anel que vira tambor ao rolar) | Works Wheel (ProfitizeBuild), portado de React | `site/css/roda-modelos.css`, `site/js/roda.js` |
| Símbolo que desenha as conexões ao aparecer | Novo, a partir do logo | `site/css/simbolo.css` |

Todas as animações respeitam `prefers-reduced-motion`.

## Fora por enquanto
- **Depoimentos e logos de clientes:** só com dados reais (a regra proíbe inventar).
- **Time:** só com pessoas e fotos reais.
