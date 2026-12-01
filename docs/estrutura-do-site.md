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
