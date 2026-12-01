# Rodar, publicar e manter

## Rodar no computador
```bash
npm install        # só na primeira vez
npm run dev        # abre em http://localhost:4321 e atualiza ao salvar
npm run build      # verifica as regras de conteúdo e gera o site em dist/
npm run preview    # abre o site já gerado
```

Não abra `dist/index.html` direto nem pelo Live Server apontando para a pasta do projeto: os caminhos do site partem da raiz (`/_astro/...`) e a página aparece sem estilo. Use `npm run dev`. Se quiser usar o Live Server, ele já está configurado em `.vscode/settings.json` para servir a pasta `dist` como raiz: rode `npm run build` antes e abra `http://127.0.0.1:5500/`.

`npm run build` roda antes o `scripts/check-regras.mjs`. Se houver travessão, ponto médio, cápsula, fonte ou biblioteca de ícones proibida, o build **falha** e mostra o arquivo e a linha.

## GitHub
Repositório: [preencher]. Branch principal: `main`.

## Cloudflare Pages
- Framework preset: **Astro**
- Build command: `npm run build`
- Build output directory: `dist`
- Variável de ambiente: `NODE_VERSION` = `22` (ou superior)

## Formulário
O destino está vazio de propósito (`formularioEndpoint` em `src/data/site.ts`). Enquanto estiver vazio, o envio mostra "Formulário em configuração". Quando o backend existir, basta colocar a URL ali: o script envia um `POST` com `FormData` (campos `nome`, `whatsapp`, `empresa`, `servicos`).

## Onde editar cada coisa
| O quê | Arquivo |
|---|---|
| Contatos, domínio do formulário | `src/data/site.ts` |
| Serviços e opções do formulário | `src/data/servicos.ts` |
| Projetos do portfólio | `src/data/projetos.ts` (imagens em `public/projetos/`) |
| FAQ, processo, missão/visão/valores, números, templates | `src/data/conteudo.ts` |
| Cores e fontes | `src/styles/global.css` |
| Domínio final | `astro.config.mjs` (`site`) |
