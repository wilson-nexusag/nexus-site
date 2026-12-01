# Identidade visual da Nexus

Marca: **nexusag** (Nexus Agência). O "x" do nome é substituído pelo símbolo.

## Logo

| Arquivo | Uso |
|---|---|
| `brand/logo/logotipo-colorido-claro.svg` | **Oficial.** Letras brancas, para fundo escuro (usado no site) |
| `brand/logo/logotipo-colorido-escuro.svg` | **Oficial.** Letras navy, para fundo claro |
| `brand/logo/*.jpg` | Referência apenas (não usar no site) |

Cópias usadas pelo site ficam em `public/brand/`. O símbolo isolado está desenhado em `src/components/Simbolo.astro` e o favicon em `public/favicon.svg`.

### Anatomia do símbolo
- Um "X" central com furo no meio, ligado por linhas a 4 nós nas pontas.
- Dois anéis concêntricos finos em volta.
- Quatro pontos coloridos: roxo no topo, lilás à esquerda, laranja à direita, verde embaixo.
- Ideia: conexão, rede, várias frentes ligadas num centro (o nome "nexus" significa ligação).

## Cores

Valores oficiais vindos dos SVGs (as variações de 1 ou 2 pontos em relação aos JPGs são compressão). Os tokens estão em `src/styles/global.css`.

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

Regras de uso:
- Base do site: **navy + branco + roxo/lilás**. Laranja e verde aparecem pouco, como os pontos do símbolo: são temperos, não cores de fundo.
- Laranja e verde nunca viram "bolinha de status" (proibido em [regras-de-conteudo.md](regras-de-conteudo.md)).

## Tipografia

- Logotipo: grotesca pesada para "nexus" e um peso mais leve com "g" de dois andares para "ag". Fonte original desconhecida.
- **Títulos: Schibsted Grotesk** (peso 800, espaçamento apertado). Grotesca editorial e pesada, conversa com o "nexus" do logo.
- **Texto: Hanken Grotesk.** Grotesca limpa e legível, de desenho próximo ao "ag".
- As duas são servidas pelo próprio site (pacotes `@fontsource-variable`), sem Google Fonts.
- O print de formulário enviado como referência usa **Poppins**, que está na lista proibida. Desse print aproveitamos só a estrutura dos campos.

## Tom de voz
- Provisório: direto, próximo e confiante. Frases curtas, sem jargão de marketing. Fala "você" com o cliente.
- O conceito central é **conexão** (nexus = ligação): juntar marca, site, tráfego e conteúdo num só plano.
- [preencher: validar com a agência]
