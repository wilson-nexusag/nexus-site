# Nexus: site institucional

Site da agência **Nexus**. Leia este arquivo e tudo em `docs/` antes de qualquer alteração.

## Regras fixas do projeto

1. **O site é 100% estático.** Nada de servidor, banco de dados, rotas de API ou renderização no servidor (SSR).
   O resultado do build precisa ser só HTML, CSS, JS e assets, pronto para o Cloudflare Pages.
2. **O código fica no GitHub** e o deploy é feito pelo Cloudflare Pages a partir do repositório.
3. **Antes de criar ou editar conteúdo, confira [docs/regras-de-conteudo.md](docs/regras-de-conteudo.md)**: lá está o que o site NUNCA pode ter.
4. **A identidade visual oficial está em [docs/identidade-visual.md](docs/identidade-visual.md)**. Não invente cores, fontes ou estilos fora dela.
5. Arquivos oficiais da marca (logo, pictogramas, fontes, manual) ficam em `brand/` e têm prioridade sobre qualquer outra escolha.
6. Fatos (preços, números, clientes, depoimentos, telefone, endereço) nunca são inventados. Se faltar, use `[preencher]`.

## Stack

- **Astro** (saída estática, sem adapter), sem framework de UI. JS só em `src/scripts/motion.ts`.
- Conteúdo editável fica em `src/data/*.ts`, não espalhado nas páginas.
- `npm run build` roda `scripts/check-regras.mjs` antes. Nunca desative essa checagem para o build passar: corrija o conteúdo.
- Textos atuais são **provisórios**. Fatos (números, clientes, contatos) ficam como `[preencher]`/`[00]`.

## Documentação

| Arquivo | Conteúdo |
|---|---|
| [docs/regras-de-conteudo.md](docs/regras-de-conteudo.md) | O que é proibido no site |
| [docs/identidade-visual.md](docs/identidade-visual.md) | Cores, fontes, logo, tom de voz |
| [docs/estrutura-do-site.md](docs/estrutura-do-site.md) | Páginas e seções de cada uma |
| [docs/servicos.md](docs/servicos.md) | Serviços da agência e textos-base |
| [docs/referencias.md](docs/referencias.md) | Sites de referência e o que aproveitar de cada um |
| [docs/deploy.md](docs/deploy.md) | Como publicar no GitHub e no Cloudflare Pages |
