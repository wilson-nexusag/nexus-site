# Nexus: site institucional

Site da agência **Nexus**. Leia este arquivo e tudo em `docs/` antes de qualquer alteração.

## Regras fixas do projeto

1. **O site é 100% estático e escrito à mão em HTML, CSS e JS puros.** Nada de framework (Astro, React...), etapa de build,
   servidor, banco de dados ou rotas de API. A pasta `site/` é publicada como está num Cloudflare Worker só de arquivos estáticos (`wrangler.jsonc`).
2. **O código fica no GitHub** e o deploy é automático pelo GitHub Actions (`.github/workflows/deploy.yml`) a cada push na `main`.
3. **Antes de criar ou editar conteúdo, confira [docs/regras-de-conteudo.md](docs/regras-de-conteudo.md)**: lá está o que o site NUNCA pode ter.
4. **A identidade visual oficial está em [docs/identidade-visual.md](docs/identidade-visual.md)**. Não invente cores, fontes ou estilos fora dela.
5. Arquivos oficiais da marca (logo, pictogramas, fontes, manual) ficam em `brand/` e têm prioridade sobre qualquer outra escolha.
6. Fatos (preços, números, clientes, depoimentos, telefone, endereço) nunca são inventados. Se faltar, use `[preencher]`.

## Stack

- **HTML, CSS e JS puros**, sem dependências para instalar. Tudo o que vai ao ar está em `site/`:
  - `site/index.html`, `site/sobre/index.html`, `site/servicos/index.html`, `site/projetos/index.html`, `site/contato/index.html`, `site/privacidade/index.html`, `site/404.html`: as páginas. `site/bio/index.html` é a página de links da bio, fora do menu e sem os blocos repetidos (veja `docs/estrutura-do-site.md`).
  - `site/css/base.css`: fontes, cores, temas e peças comuns. `site/css/<parte>.css`: estilo de cada parte (cabeçalho, FAQ, formulário...).
  - `site/js/motion.js`: ponto de entrada do JS (carrega os outros módulos de `site/js/`). `site/js/vendor/lenis.mjs`: biblioteca de rolagem suave.
- **Escopo do CSS:** cada parte marca os próprios elementos com um atributo `data-c-<parte>` (ex.: `data-c-faq`), e o `<parte>.css` só vale para eles. Ao criar um elemento numa parte, copie o atributo dela; ao criar uma regra, inclua o atributo no seletor. Página que usa uma parte precisa do `<link>` do CSS dela no `<head>`.
- **Blocos repetidos:** cabeçalho, rodapé e o `<head>` (inclusive o script inline de tema e de troca de página, o `<link rel="preload">` da fonte de títulos, o `<link>` de `transicao.css`, de `carregando.css` e de `cookies.css` e o `<script>` de `carregando.js`; no rodapé, os links Privacidade e Cookies) estão copiados em todas as páginas; o formulário, em Início, Contato e no modal do diagnóstico (`site/js/diagnostico.js`); o `<link>` de `formulario.css`, `simbolo.css` e `diagnostico.css` vai em todas as páginas, porque o modal abre em qualquer uma. Ao mudar um deles, mude em todas as cópias.
- **Cookies e conteúdo de terceiros:** nada de fora (YouTube, Analytics, Pixel...) carrega sem consentimento. Use `data-consentimento="<categoria>"` com `data-src` no iframe ou no `<script type="text/plain">`, ou chame `exigir()` de `site/js/cookies.js`. Ao adicionar um serviço novo, atualize também `site/privacidade/index.html`.
- Rode `npm run check:regras` antes de publicar (o GitHub Actions também roda antes de cada deploy). Nunca desative essa checagem: corrija o conteúdo.
- Textos atuais são **provisórios**. Fatos (números, clientes, contatos) ficam como `[preencher]`/`[00]`.

## Documentação

| Arquivo | Conteúdo |
|---|---|
| [docs/regras-de-conteudo.md](docs/regras-de-conteudo.md) | O que é proibido no site |
| [docs/identidade-visual.md](docs/identidade-visual.md) | Cores, fontes, logo, tom de voz |
| [docs/estrutura-do-site.md](docs/estrutura-do-site.md) | Páginas e seções de cada uma |
| [docs/servicos.md](docs/servicos.md) | Serviços da agência e textos-base |
| [docs/referencias.md](docs/referencias.md) | Sites de referência e o que aproveitar de cada um |
| [docs/deploy.md](docs/deploy.md) | Como publicar no GitHub e no Cloudflare Workers |
