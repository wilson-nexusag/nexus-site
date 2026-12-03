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
- **Hero:** logotipo nexusag em tamanho de tela com um anel 3D dos modelos de site girando em volta (`AnelModelos.astro`, `src/scripts/anel.ts`). Gira sozinho, acelera com a rolagem, pode ser arrastado e inclina com o mouse; clicar numa capa abre o modelo. Na base, a proposta da agência e o CTA. Referência: draper.framer.website.
- **Sobre nós (resumo):** texto curto e imagem, com link para `/sobre`.
- **Serviços (resumo):** títulos e subtítulos dos 6 serviços, com link para `/servicos`.
- **Criação e desenvolvimento:** vitrine de modelos em duas faixas que passam devagar, a de cima para a esquerda e a de baixo para a direita, com o nome do modelo e o nicho (`VitrineModelos.astro`).
- **Projetos (resumo):** vitrine criativa dos sites criados, com link para `/projetos`.
- **Contato:** o formulário.

## Sobre nós
Referência: Crevix `/about`. Textos e imagens: história, números reais, missão/visão/valores e time (se houver).

## Serviços
Referência: Crevix `/service`.
- Os 6 serviços com título e subtítulo.
- **Criação e desenvolvimento:** roda com os 13 segmentos do portfólio de modelos (portfolio-modelos.web.app), cada capa abre o segmento. A roda fica presa no centro da tela e a rolagem da página gira os modelos; depois do último, a página segue.
- FAQ (acordeão).
- Formulário.

## Projetos
Referência: Crevix `/project`.
- **Capa** com o rastro de criativos que segue o mouse (`TopoPagina` com `trilha`).
- **Identidade visual:** um cartão claro por marca, empilhados ao rolar, com nome, layouts do kit, três recortes da prancha e o botão que amplia a prancha inteira (`IdentidadeVisual.astro`, dados em `src/data/identidade.ts`, pranchas em `public/identidade/`). As marcas são fictícias, modelos de portfólio; a página mostra só as 6 primeiras da lista (`quantasMarcas`).
- **Criativos:** túnel 3D em tela cheia; a rolagem atravessa o túnel e os criativos da Início passam em volta do nome da seção (`TunelCriativos.astro`, `src/scripts/tunel.ts`). O túnel só segura a rolagem quando ocupa a maior parte da tela e se encaixa nela; nas pontas a página segue.
- **Criação e desenvolvimento:** a mesma vitrine de sites da Início (`VitrineModelos.astro`).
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
| Luz animada no fundo da capa | Crevix (vídeo na capa) | `FundoLuz.astro` + `src/scripts/luz.ts` (shader próprio, não usamos o vídeo deles) |
| Rolagem suave com inércia | Crevix (Framer) | Lenis, em `src/scripts/motion.ts` |
| Entrada de baixo para cima com desfoque (0,6 a 1,1s) | Crevix (parâmetros extraídos do HTML) | `[data-revelar]` em `global.css` |
| Cartão grande que cresce ao rolar | Crevix ("Showreel") | Manifesto na Início, `[data-escala]` |
| Menu de vidro fosco flutuante, texto que rola no hover | Crevix | `Cabecalho.astro` |
| Botões com preenchimento que sobe e efeito magnético | Novo | `.botao` + `[data-magnetico]` |
| Processo em cartões claros | Crevix | `Processo.astro` (ordem pela trilha de nós, sem números) |
| FAQ em duas colunas de cartões claros | Crevix | `Faq.astro` |
| Chamada final com fundo animado | Crevix | `Chamada.astro` |
| Logo gigante no rodapé | Crevix | `Rodape.astro` |
| Título revelado palavra por palavra | Crevix (todas as páginas) | `TituloAnimado.astro` |
| Lista de serviços com prévia que segue o cursor | Crevix `/service` | `ListaServicos.astro` |
| Letreiro rolante | Kontra (logos) | `Letreiro.astro`, com o "X" do símbolo como separador |
| Faixa horizontal arrastável | Kontra (processo) | `FaixaProjetos.astro`, `Processo.astro` |
| Cartões empilhados ao rolar | Crevix `/project` | `IdentidadeVisual.astro` |
| Mosaico com filtro por categoria | Crevix `/project` | `GaleriaProjetos.astro` (filtro em abas sublinhadas, sem cápsula) |
| FAQ em acordeão | Crevix e Kontra | `Faq.astro` (sem numeração) |
| Roda de modelos (anel que vira tambor ao rolar) | Works Wheel (ProfitizeBuild), portado de React | `RodaModelos.astro`, `src/scripts/roda.ts` |
| Símbolo que desenha as conexões ao aparecer | Novo, a partir do logo | `Simbolo.astro` |

Todas as animações respeitam `prefers-reduced-motion`.

## Fora por enquanto
- **Depoimentos e logos de clientes:** só com dados reais (a regra proíbe inventar).
- **Time:** só com pessoas e fotos reais.
