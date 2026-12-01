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
- **Hero** com a proposta da agência e o CTA.
- **Sobre nós (resumo):** texto curto e imagem, com link para `/sobre`.
- **Serviços (resumo):** títulos e subtítulos dos 6 serviços, com link para `/servicos`.
- **Projetos (resumo):** vitrine criativa dos sites criados, com link para `/projetos`.
- **Contato:** o formulário.

## Sobre nós
Referência: Crevix `/about`. Textos e imagens: história, números reais, missão/visão/valores e time (se houver).

## Serviços
Referência: Crevix `/service`.
- Os 6 serviços com título e subtítulo.
- **Templates de sites:** vitrine dos modelos de site que a agência oferece.
- FAQ (acordeão).
- Formulário.

## Projetos
Referência: Crevix `/project`.
- Filtro por categoria: Identidade visual, Sites, Tráfego pago, Marketing digital, Softwares e chatbots.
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
| Destaques grandes empilhados ao rolar | Crevix `/project` | `projetos.astro` |
| Mosaico com filtro por categoria | Crevix `/project` | `GaleriaProjetos.astro` (filtro em abas sublinhadas, sem cápsula) |
| FAQ em acordeão | Crevix e Kontra | `Faq.astro` (sem numeração) |
| Templates com página rolando no hover | Novo | `Templates.astro` |
| Símbolo que desenha as conexões ao aparecer | Novo, a partir do logo | `Simbolo.astro` |

Todas as animações respeitam `prefers-reduced-motion`.

## Fora por enquanto
- **Depoimentos e logos de clientes:** só com dados reais (a regra proíbe inventar).
- **Time:** só com pessoas e fotos reais.
