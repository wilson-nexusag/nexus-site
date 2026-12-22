# Estrutura do site

## Páginas

| Página | URL |
|---|---|
| Início | `/` |
| Sobre nós | `/sobre` |
| Serviços | `/servicos` |
| Projetos | `/projetos` |
| Contato | `/contato` |
| Política de privacidade | `/privacidade` (link no rodapé e no aviso de cookies) |
| Links da bio | `/bio` (fora do menu: nenhuma página linka para ela) |

## Início
Uma prévia de todas as páginas, mais objetiva:
- **Hero:** logotipo nexusag em tamanho de tela com um anel 3D dos modelos de site girando em volta (`site/css/anel-modelos.css`, `site/js/anel.js`). Gira sozinho, acelera com a rolagem, pode ser arrastado e inclina com o mouse; clicar numa capa abre a página do modelo em `/projetos/<segmento>/` (na mesma aba, com a transição de página). Na base, só o título com a proposta da agência; o canto direito fica livre para o botão do chat. Referência: draper.framer.website.
- **Sobre nós (resumo):** texto curto e imagem, com link para `/sobre`.
- **Serviços (resumo):** títulos e subtítulos dos 6 serviços, com link para `/servicos`.
- **Criação e desenvolvimento:** vitrine de modelos em duas faixas que passam devagar, a de cima para a esquerda e a de baixo para a direita, com o nome do modelo e o nicho (`site/css/vitrine-modelos.css`).
- **Projetos (resumo):** vitrine criativa dos sites criados, com link para `/projetos`.
- **Nossos clientes** (`#clientes`, entre Projetos e Como trabalhamos): faixa de logos soltas, sem caixa nem fundo, que anda sem parar para a esquerda. Com JS, dá para arrastar a faixa para os dois lados com o mouse ou o dedo (o cursor vira a mãozinha, que fecha ao segurar); ao soltar, ela segue com o embalo e volta ao próprio ritmo. Em repouso as logos ficam em preto e branco, um pouco apagadas; com o mouse em cima, a logo ganha as próprias cores e cresce de leve, e a faixa desacelera até quase parar. No celular, a logo que passa pelo meio da faixa acende sozinha. Cada logo diz a tinta em que foi desenhada (`data-tinta`: escura, clara, media ou neutra), e é ela que decide se a logo é invertida no tema atual. Quando a marca tem versões oficiais para os dois fundos, a de fundo escuro entra no tema escuro (Monta, Cotavia e Ortiva, arquivos `*-clara.webp`; Vyra, `vyra-branca.svg`, com `vyra-escura.svg` no tema claro); quando não tem, a versão em cor troca o claro pelo escuro mantendo o tom das cores. Logos em `site/clientes/`: dez capturadas dos modelos publicados do repositório nexus.templates (Vyra, N3 Drinks, Mecha Barbearia, Monta Burger, Camélia Estética, Sorrisus Prime, Cotavia, Ortiva, Vilela Rocha, Cobre Barbearia), mais Empajohn, THD Engenharia e WN. Estilo em `site/css/clientes.css`, comportamento em `site/js/clientes.js`. Para pôr uma logo nova, copie um `<li>` nas duas metades da lista (na segunda, o `<li>` leva `aria-hidden`); o nome da marca vai no `alt` da imagem `.pb`.
- **Instagram:** logo antes do formulário, mostra a conta @nexusag_co. Texto com o botão "Seguir" à esquerda e dois celulares desencontrados à direita: uma foto do perfil (`site/criativos/instagram-perfil.webp`, a imagem já traz o aparelho) e um aparelho desenhado em CSS, nas mesmas medidas, com um Shorts do YouTube (`I1OXkVvRvm8`) rodando mudo e em loop. O vídeo ocupa a altura toda da tela, sem zoom (com zoom ele perdia informação). Uma capa (`site/criativos/instagram-video-capa.webp`) cobre a tela nos primeiros segundos, quando o player mostra nome do canal e controles. Um botão em cima do aparelho do vídeo liga o som. Estilo em `site/css/instagram.css`, som em `site/js/instagram.js`. Substituiu a seção "Impacto" (2026-12-08).
- **Contato:** o formulário.

## Sobre nós
Referência: Crevix `/about`. Textos e imagens: história, números reais, missão/visão/valores e processo.
- **Topo:** o mesmo céu estrelado da capa de Projetos (`site/css/ceu-estrelado.css`), no lugar das curvas de nível.
- **Como trabalhamos (percurso):** as cinco etapas são painéis que se abrem um de cada vez (no computador lado a lado, o aberto ocupa o espaço que sobra e os fechados mostram o nome de pé; no celular, acordeão vertical). Uma linha liga os nós das etapas e um sinal corre por ela; quando chega ao próximo nó, a etapa seguinte abre, e a linha fica pintada com a cor de cada etapa (Diagnóstico roxo, Estratégia laranja, Criação verde, Lançamento lilás, Otimização com as quatro). No fim da linha, o anel do resultado acende. Cada painel aberto tem um desenho próprio animado: radar de cinco eixos que mede a marca e marca o ponto mais fraco, rota escolhida entre caminhos, peças que se encaixam com a mesma cor, ondas que alcançam o público e barras ajustadas com a tendência subindo. A sequência começa quando a seção aparece, espera com o mouse ou o foco em cima e para na Otimização; o botão abaixo pausa, continua ou recomeça. Clicar numa etapa ou usar as setas assume o controle. Sem JS, as etapas aparecem todas abertas, em lista; com movimento reduzido, nada anda sozinho. Estilo em `site/css/percurso.css`, comportamento em `site/js/percurso.js`.

## Serviços
A página tem quatro seções: a capa (espiral), "Como trabalhamos", "Softwares e chatbots" e o FAQ. O formulário fica na página Contato.
- **Capa:** hélice 3D adaptada do "Vortex Helix" de rovellestudio.framer.website. Na espiral entram três serviços, três peças de cada, nesta ordem:
  - **Criativos:** posts 1:1 de `site/criativos/` (dois posts de exemplo da Nexus, `nexus-*.jpg`, exportados de `criativos/png/`, e um carrossel que passa as telas sozinho quando está na frente). Só imagens: motions ficam fora, para a espiral ser leve.
  - **Criação de sites:** capas 16:10 de `site/modelos/`; na tela cheia, o botão "Abrir o site" leva ao modelo em templates.nexusag.co.
  - **Identidade visual:** pranchas 3:2 de `site/identidade/`.
  
  Cada peça mantém a proporção dela. Texto da capa à esquerda, espiral no meio e, à direita, um menu fixo com os três serviços: o da peça da frente fica aberto (nome da peça, descrição e o que inclui) e clicar noutro gira a espiral até ele; no celular, texto em cima e os três nomes embaixo. A espiral ocupa uma tela e não depende da rolagem: gira só por arraste (mouse ou dedo), pelas setas ou pelo menu, sem fim (volta ao começo). O verso aparece borrado atrás e o clique abre a peça em tela cheia. Sem JS, as peças viram uma grade. Os textos de cada serviço ficam nos atributos `data-tipo`, `data-sub` e `data-lista` dos botões da lista `.hx-fonte`. Estilo em `site/css/helice-criativos.css`, comportamento em `site/js/helice.js` (a espiral é desenhada em WebGL2 num único canvas, duas chamadas à GPU por quadro; se o navegador não tiver WebGL2, por exemplo com a aceleração de hardware desligada, ela é desenhada em Canvas 2D; o modo usado fica em `data-render` no trilho).
- **Como trabalhamos:** a rolagem monta o símbolo da Nexus. O palco fica preso na tela; cada etapa acende um dos quatro pontos, na ordem da marca (Diagnóstico no roxo de cima, Estratégia no laranja, Criação no verde, Lançamento no lilás), e puxa a conexão até o próximo, com um sinal na ponta da linha. Na Otimização o ciclo fecha, o X central gira para o lugar e sinais passam a circular pelas conexões. Ao lado, o título da seção e as etapas: a atual grande, em itálico e na cor dela, com a descrição aberta; clicar numa etapa leva até ela. A sequência aparece pelo desenho, sem números. Sem JS, o símbolo vem pronto e todas as descrições abertas. Estilo em `site/css/etapas.css`, comportamento em `site/js/etapas.js`. (A página Sobre usa outro componente, o percurso: veja acima.)
- **Softwares e chatbots** (`#chatbots`, tom roxo): venda do serviço de chatbots. Texto à esquerda ("Um vendedor que nunca dorme.", o que entra e os botões "Quero um chatbot", que leva a `/contato`, e "Conversar com o nosso", que abre o chat da Nexus e só aparece com JS). À direita, um celular grande desenhado em CSS, sempre escuro, com uma conversa de exemplo que se escreve sozinha em loop: um cliente pede horário às 3h12 e o assistente responde, oferece opções, reserva e avisa a equipe. Um robô desenhado para a seção (SVG próprio, sem biblioteca) espia por cima do aparelho: a antena troca entre as quatro cores, ele pisca, olha para quem fala e mexe a boca quando a mensagem chega; enquanto ele "digita", os quatro pontos do símbolo acendem em losango. Atrás do celular, os anéis do símbolo; em volta, quatro notas nas posições das cores (Responde na hora no roxo, Entende o pedido no laranja, Fecha o horário no verde, Avisa a sua equipe no lilás) que acendem quando a conversa chega na etapa delas. O ritmo da conversa é ajustado em `RITMO`, no topo do JS. No celular estreito, as notas descem para baixo do aparelho. Só anima com a seção na tela; sem JS ou com "reduzir movimento", a conversa vem inteira e as notas acesas. Textos provisórios. Estilo em `site/css/chatbot-vendas.css`, comportamento em `site/js/chatbot-vendas.js`.
- FAQ (acordeão).

## Projetos
Referência: Crevix `/project`.
- **Capa** com céu estrelado em CSS puro (`site/css/ceu-estrelado.css`, sem JS): três camadas de estrelas pequenas caindo devagar em velocidades diferentes, estrelas nas quatro cores do símbolo piscando, uma estrela cadente rara e uma luz suave das cores da marca ao fundo. Usa os tokens do tema, então funciona no claro e no escuro. Substituiu o rastro de criativos que seguia o mouse (2026-12).
- **Identidade visual:** um cartão claro por marca, empilhados ao rolar, com nome, layouts do kit, três recortes da prancha e o botão que amplia a prancha inteira (`site/css/identidade-visual.css`, pranchas em `site/identidade/`). As marcas são fictícias, modelos de portfólio; a página mostra 6, cada uma num `<article class="kit">` de `site/projetos/index.html`.
- **Criativos:** túnel 3D em tela cheia; a rolagem atravessa o túnel e os criativos da Início passam em volta do nome da seção (`site/css/tunel-criativos.css`, `site/js/tunel.js`). O túnel só segura a rolagem quando ocupa a maior parte da tela e se encaixa nela; nas pontas a página segue.
- **Criação e desenvolvimento:** a mesma vitrine de sites da Início (`site/css/vitrine-modelos.css`). Cada capa abre a página do projeto.
- Exibição criativa: nada de grade genérica de cards.

### Página de cada site (`/projetos/<nicho>/`)
Uma página por site da vitrine (13), no molde de estudo de caso de rovellestudio.framer.website/work/holla-brand-design. Estilo em `site/css/pagina-projeto.css`.
- **Topo:** link "Todos os projetos", nicho, nome do site grande, resumo e a ficha (Segmento, Projeto, Destaques e o link do modelo).
- **Capa:** a tela de abertura do site, que cresce até a largura toda ao rolar (`data-escala`).
- **Visão geral:** título e dois parágrafos sobre o que o site faz.
- **Galeria:** uma tela do computador grande, duas lado a lado, três telas de celular num painel e mais uma tela grande. Parallax leve (`data-parallax-y`).
- **O que o site tem:** as seções do site em lista corrida, com os botões "Abrir o site" (o modelo em templates.nexusag.co) e "Quero um site assim".
- **Mais projetos:** os dois próximos sites da lista (o último volta para o primeiro).

As imagens ficam na pasta de cada página (`capa.webp`, `tela-1..4.webp`, `celular-1..3.webp`) e são capturas do modelo premium de cada nicho. Os textos são provisórios e descrevem só o que o modelo realmente tem. Ao mudar o cabeçalho ou o rodapé, mude também nessas 13 páginas.

## Contato
Sem topo de página: abre direto na seção "Contato" da Início (texto à esquerda, formulário à direita), com o título como `<h1>`; só o botão muda: verde, com o ícone do WhatsApp, e abre a conversa com a mensagem já escrita (nome, empresa e serviços). Formulário com os campos:
- Nome
- WhatsApp
- Empresa ou projeto
- Tipo de serviço

## Página não encontrada (`404.html`)
O Worker da Cloudflare serve `site/404.html` para qualquer endereço que não existe.
- Texto à esquerda: "Erro 404", título "Essa conexão se perdeu.", botões para a Início e o Contato e links diretos para Sobre, Serviços e Projetos.
- À direita, o símbolo da Nexus com o ponto laranja solto, flutuando longe da vaga e preso aos nós por fios tracejados. O visitante arrasta o ponto de volta (ou usa Enter/Espaço com o foco nele); ao encaixar, os fios ficam firmes e uma onda sai dos anéis. Script em `site/js/religar.js`, estilo em `site/css/pagina-404.css`.

## Links da bio (`/bio`)
Página de links para a bio do Instagram e das redes, no lugar de um Linktree. O site não linka nem redireciona para ela, e ela tem `noindex` para não aparecer na busca.
- Logo completa (símbolo ao lado do nome, `site/brand/logo-completo-claro.png` no escuro e `logo-completo-escuro.png` no claro; originais em `brand/logo/`), uma frase e três links empilhados, só com ícone e nome: **WhatsApp** (laranja, abre o wa.me com "Olá! Vim pelo link da bio."), **Site** (`/`) e **Serviços** (`/servicos/`). Ícones desenhados para a página: o balão do WhatsApp do rodapé, um globo e os quatro pontos do símbolo ligados em losango. No hover, a cor de cada link sobe do fundo (lilás e verde).
- Fundo: a animação Alcance do site (`site/css/fundo-alcance.css` + `site/js/alcance.js`), presa à tela inteira. Botão de tema no canto, com a mesma chave `nexus-tema` do site.
- Página leve de propósito: sem cabeçalho, rodapé, chat, tela de carregando, Maré nem aviso de cookies (não carrega nada de terceiros). Tem script próprio (`site/js/bio.js`) e não usa o `motion.js`. Por isso fica fora da regra dos blocos repetidos do CLAUDE.md.
- Estilo em `site/css/bio.css`. O número do WhatsApp é o mesmo do rodapé e do chat: ao trocar um, troque aqui também.

## Cookies e privacidade (todas as páginas)
- **Aviso de cookies** (`site/js/cookies.js` + `site/css/cookies.css`): na primeira visita, um quadro no canto de baixo à esquerda (o direito é do chat) pergunta sobre os cookies opcionais, com Aceitar todos e Recusar opcionais do mesmo tamanho e o link Escolher, que abre o painel de preferências. A escolha fica no navegador (`localStorage` "nexus-cookies") e muda a qualquer hora pelo botão Cookies do rodapé.
- **Categorias:** Necessários (tema, resposta ao aviso, conversa do chat; sempre ligados) e Vídeos do YouTube. A categoria Medição de visitas já existe no código, desligada: ao instalar Analytics ou Pixel, ligue `ativa` nela, carregue o script com `<script type="text/plain" data-consentimento="medicao" data-src="...">`, aumente `VERSAO` (para perguntar de novo) e atualize a política.
- **Vídeos do YouTube** só carregam com consentimento: o Shorts da Início (iframe com `data-src`) mostra um aviso na tela do celular e o vídeo da Sobre pede ao clicar no play. Os dois avisos têm Permitir e ver.
- **Política de privacidade** (`site/privacidade/`): o que o formulário coleta (via Formspree), o chat, o armazenamento no navegador, YouTube, hospedagem na Cloudflare e os direitos da LGPD. Razão social, CNPJ, endereço, encarregado, prazo de guarda e data estão como [preencher].

## Formulário (Início, Contato e modal do diagnóstico)
Na Início, envia para o Formspree sem sair da página. Na Contato e no modal (aberto pelos botões "Diagnóstico gratuito" e "Fale com a Nexus" de todas as páginas), abre o WhatsApp com a mensagem pronta. Detalhes em [deploy.md](deploy.md).

## Animações e padrões adaptados das referências
| Padrão | De onde veio | Onde está |
|---|---|---|
| Luz animada no fundo da capa | Crevix (vídeo na capa) | `site/css/fundo-luz.css` + `site/js/luz.js` (shader próprio, não usamos o vídeo deles) |
| Rolagem suave com inércia | Crevix (Framer) | Lenis, em `site/js/motion.js` |
| Entrada de baixo para cima com desfoque (0,6 a 1,1s) | Crevix (parâmetros extraídos do HTML) | `[data-revelar]` em `global.css` |
| Cartão grande que cresce ao rolar | Crevix ("Showreel") | Manifesto na Início, `[data-escala]` |
| Menu de vidro fosco flutuante, texto que rola no hover | Crevix | `site/css/cabecalho.css` |
| Botões com preenchimento que sobe e efeito magnético | Novo | `.botao` + `[data-magnetico]` |
| Processo em painéis que se abrem, com sinal correndo pela linha das etapas | cardexpandcoll, progress-component e moderntimeline (Framer) | `site/css/percurso.css` + `site/js/percurso.js` (ordem pela linha de nós, sem números) |
| FAQ em duas colunas de cartões claros | Crevix | `site/css/faq.css` |
| Chamada final com fundo animado | Crevix | `site/css/chamada.css` |
| Logo gigante no rodapé | Crevix | `site/css/rodape.css` |
| Título revelado palavra por palavra | Crevix (todas as páginas) | atributo `data-palavras` (`site/js/motion.js`) |
| Lista de serviços em linhas de tipografia grande | Crevix `/service` | `site/css/lista-servicos.css` |
| Letreiro rolante | Kontra (logos) | `site/css/letreiro.css`, com o "X" do símbolo como separador |
| Faixa horizontal arrastável | Kontra (processo) | `[data-arrastar]` em `site/js/motion.js` (sem uso no momento) |
| Cartões empilhados ao rolar | Crevix `/project` | `site/css/identidade-visual.css` |
| Estudo de caso de cada site (ficha, capa que cresce, galeria, próximos projetos) | Rovelle `/work/holla-brand-design` | `site/css/pagina-projeto.css` |
| Mosaico com filtro por categoria | Crevix `/project` | fora do site atual |
| FAQ em acordeão | Crevix e Kontra | `site/css/faq.css` (sem numeração) |
| Roda de modelos (anel que vira tambor ao rolar) | Works Wheel (ProfitizeBuild), portado de React | `site/css/roda-modelos.css`, `site/js/roda.js` (fora do site atual: saiu da página Serviços) |
| Símbolo que desenha as conexões ao aparecer | Novo, a partir do logo | `site/css/simbolo.css` |

Todas as animações respeitam `prefers-reduced-motion`.

## Fora por enquanto
- **Depoimentos:** só com dados reais (a regra proíbe inventar). Logos de clientes: na seção Nossos clientes da Início, com a lista dada pelo dono.
- **Time além dos sócios:** só com pessoas e fotos reais.

## Chat da Nexus (todas as páginas)
Botão flutuante no canto de baixo à direita, com o símbolo da Nexus sobre o navy e um anel nas quatro cores. Ao abrir, os pontos e as ligações se recolhem e o X central vira o botão de fechar. A janela abre num círculo a partir do botão (como a troca de tema). No topo, o logotipo sobre uma luz das quatro cores.
- **Conversa guiada:** a Nexus pergunta "O que podemos fazer por você?" com as opções Serviços, Dúvidas, Outro assunto e Falar com a equipe.
  - **Serviços:** os 7 serviços e o Pacote completo. Cada um mostra o subtítulo e faz uma pergunta de triagem (ex.: em Criação de sites, "Primeiro site, refazer o atual ou página de vendas?"). Sites e Identidade visual também levam a `/projetos/`.
  - **Dúvidas:** as perguntas do FAQ de Serviços, com as mesmas respostas, mais "Quanto custa?" (o valor depende do escopo, sem preço).
  - **Outro assunto:** a pessoa escreve do jeito dela; se o texto falar de um serviço ou de uma dúvida, o chat reconhece e confirma.
- **Texto livre a qualquer momento:** palavras-chave simples (site, logo, anúncio, preço, prazo, WhatsApp...) levam ao serviço ou à dúvida certa; o que o chat não reconhece segue para a equipe.
- **Triagem para o WhatsApp:** no fim, a Nexus pede o nome (dá para pular) e mostra o resumo (nome, assunto, detalhe) com o botão "Continuar no WhatsApp", que abre o wa.me com a mensagem já escrita.
- Enquanto a Nexus "digita", os quatro pontos do símbolo acendem em losango, na ordem da marca.
- A conversa fica salva na aba (sessionStorage) e continua ao trocar de página. O convite ("Em que posso te ajudar?") fica ao lado do botão do chat e aparece logo que a página carrega, sempre que o chat está fechado; depois entra e sai num ciclo de 7s (7s à vista, 7s escondido; com o mouse ou o foco nele, espera para sair); para quem já conversou, vira "Quer continuar de onde parou?". É um balão de conversa sem botão de fechar, com a cauda no canto de baixo apontando para a logo. Entrada: o botão balança e acende os pontos, o balão abre num círculo a partir dele com um leve quique, os quatro pontos "digitam" por um instante e o texto chega,. O convite não tem som. Cada resposta do robô dentro do chat aberto toca um som curto de mensagem nova: duas notas suaves de piano elétrico (mi e si), geradas pelo navegador (`site/js/som.js`, chamado de `site/js/chatbot.js`), sem arquivo de áudio. Abrir o chat já é um clique, então o navegador libera o som. Além deste, o site só tem som na tela de carregando (ver `docs/identidade-visual.md`). Saída: o balão encolhe e se recolhe para o botão.
- Sem JS, o chat não aparece (o WhatsApp continua no rodapé). Com "reduzir movimento", nada anima.
- Os textos ficam em `site/js/chatbot.js` (listas `SERVICOS`, `DUVIDAS` e `PASSOS`) e são provisórios. Estilo em `site/css/chatbot.css`.
