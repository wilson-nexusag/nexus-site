# Regras de conteúdo: o que o site NÃO pode ter

> Esta lista é obrigatória. Toda página, seção, componente ou texto novo deve ser checado contra ela antes de ser entregue.

## Numerais em tópicos

- Nada de "01", "02", "03" ou "1.", "2.", "3." marcando seções, etapas, cards ou benefícios.
- Nada de contadores decorativos grandes ao lado de títulos ("/01", "Nº 01", "Etapa 01").
- Se a ordem importa de verdade (um passo a passo), mostre a sequência pelo layout: linha do tempo, setas, posição na tela. Não pelo número.

## Travessão e bolinha separadora

- Proibido o travessão "—" e o meia-risca "–" no texto e nos títulos. Reescreva a frase com vírgula, ponto ou dois-pontos.
  - Errado: "Sem treinamento, o padrão muda de pessoa para pessoa — e o cliente sente."
  - Certo: "Sem treinamento, o padrão muda de pessoa para pessoa. E o cliente sente."
- Proibido o ponto médio "·" e o "•" como separador entre palavras ("AceleraISP · a consultoria do INB").
- Proibidas as bolinhas coloridas de status/destaque antes de um texto (o pontinho verde/azul piscando).
- Proibido o traço decorativo antes de títulos e subtítulos: aquela linha horizontal curta e colorida ao lado do texto de apoio. Exemplo do que não fazer: `——— Diagnóstico rápido`.
  - Vale também quando o traço é feito em CSS: `::before` / `::after` com `width` pequeno e `height: 1px` ou `2px`, `border-top` curto, `<span class="line">`, `<hr>` inline. Não só quando é o caractere "—".
  - O texto de apoio aparece sozinho, sem linha, traço ou marcador na frente nem atrás.

## Selo em cápsula (pill / badge / eyebrow)

- Proibido o selinho arredondado em formato de cápsula acima do título, com borda fina, texto em caixa-alta espaçada e bolinha na frente. Exemplo do que não fazer: `( • ACELERAISP · A CONSULTORIA DO INB )`.
- Evitar `border-radius: 999px` / `9999px` / `rounded-full` em qualquer etiqueta, tag ou chip de texto.
- Se precisar de um texto de apoio acima do título, use texto simples, sem caixa e sem borda, ou integre ao próprio título.

## Grade de cards com ícone em quadradinho

- Proibido o padrão "card escuro com borda fina + ícone pequeno dentro de um quadrado arredondado colorido + título em negrito + descrição cinza", repetido em grade 3x2.
- Proibido ícone de linha fina dentro de caixinha com fundo translúcido (`bg-primary/10`, `rgba(..., 0.1)`) e cantos arredondados.
- Em vez disso: variar tamanhos e formatos dos blocos, usar foto, ilustração própria, tipografia grande, lista corrida, ou blocos sem ícone.

## Ícones padrão

- Proibidas as bibliotecas: Lucide, Heroicons, Feather, Tabler, Phosphor, Font Awesome, Material Icons/Symbols, Bootstrap Icons, Ionicons.
- Proibidos também os mesmos desenhos copiados como SVG inline: chama, alvo, setas cruzadas, gráfico caindo, capelo, raio, escudo com check, foguete, estrela de brilho, check em círculo.
- Proibido emoji como ícone.
- Quando precisar de ícone: desenhar SVG próprio no estilo da marca (traço, preenchimento e cantos coerentes com a identidade), usar pictogramas da própria marca em `brand/`, ou não usar ícone.

## Fontes padrão

Proibidas como fonte principal (título ou corpo):

> Inter, Manrope, Outfit, Plus Jakarta Sans, DM Sans, Space Grotesk, Satoshi, General Sans, Poppins, Montserrat, Roboto, Open Sans, Lato, Nunito, Raleway, Geist, IBM Plex Sans, Work Sans, Sora, Instrument Serif, Fraunces, Playfair Display.

Exceção na Nexus: a **Plus Jakarta Sans** é fonte oficial da marca (subtítulos e parágrafos, veja [identidade-visual.md](identidade-visual.md)) e por isso está liberada no `npm run check:regras`.

Também liberada: a **Geist Mono**, só nos títulos de seção (`.apoio`, entre chaves), por pedido do dono em 2026-12-20 (em teste). A Geist sem "Mono" continua proibida.

- Proibido depender só de `system-ui`, `sans-serif` ou da pilha padrão do navegador.

Escolha da fonte:

- Cada projeto escolhe sua própria dupla de fontes a partir da personalidade da marca, e não repete a dupla do projeto anterior.
- Sugestões fora do padrão (Google Fonts): Familjen Grotesk, Schibsted Grotesk, Onest, Hanken Grotesk, Archivo / Archivo Narrow, Bricolage Grotesque, Unbounded, Syne, Chivo, Red Hat Display, Figtree, Epilogue, Big Shoulders Display, Anybody, Literata, Newsreader, Gloock.
- Se a marca tem fonte definida em `brand/`, ela tem prioridade.

## Técnico (fixo)

- Nada que dependa de servidor: sem backend, banco de dados, login ou API própria.
- Nenhuma chave de API, senha ou token no código (o repositório vai para o GitHub).

## Checklist antes de entregar qualquer página

- [ ] Nenhum "—", "–", "·" ou "•" em textos visíveis.
- [ ] Nenhum numeral marcando seção, etapa ou card.
- [ ] Nenhuma pill/badge/eyebrow, nem `border-radius: 999px` em etiquetas.
- [ ] Nenhum traço decorativo (caractere ou CSS) junto a títulos.
- [ ] Nenhuma grade de cards com ícone em quadradinho.
- [ ] Nenhuma biblioteca de ícones proibida, nenhum emoji como ícone.
- [ ] Fontes fora da lista proibida.
