# Rodar, publicar e manter

O site é feito só de arquivos prontos (HTML, CSS, JS e imagens) na pasta `site/`. Não há etapa de build: o que está em `site/` é exatamente o que vai ao ar.

## Rodar no computador
```bash
npm run dev            # abre em http://localhost:4321
npm run check:regras   # confere as regras de conteúdo
```

O `npm run dev` só precisa do Node instalado; não há pacotes para baixar. Depois de salvar um arquivo, recarregue a página no navegador.

Não abra `site/index.html` com dois cliques: os caminhos do site começam na raiz (`/css/...`, `/js/...`) e os scripts são módulos, que o navegador só carrega por um endereço `http://`. A página apareceria sem estilo. Use `npm run dev` ou o Live Server do VS Code, que já está configurado em `.vscode/settings.json` para usar a pasta `site/` como raiz: abra `http://127.0.0.1:5500/`.

O `npm run check:regras` mostra o arquivo e a linha de cada problema: travessão, ponto médio, cápsula, fonte ou biblioteca de ícones proibida.

## GitHub
Repositório: [preencher]. Branch principal: `main`.

## Cloudflare Pages
- Framework preset: **None**
- Build command: `npm run check:regras` (se uma regra for quebrada, o deploy para)
- Build output directory: `site`
- Variável de ambiente: `NODE_VERSION` = `22` (ou superior)

## Formulário
O destino está vazio de propósito. Enquanto estiver vazio, o envio mostra "Formulário em configuração". O formulário aparece em duas páginas: `site/index.html` e `site/contato/index.html`. Quando o backend existir, em cada uma delas, na tag `<form class="formulario" ...>`, coloque a URL em `data-endpoint="..."` e acrescente `action="..."` com a mesma URL. O script envia um `POST` com `FormData` (campos `nome`, `whatsapp`, `empresa`, `servicos`).

## Onde editar cada coisa
Os textos ficam direto no HTML das páginas. Alguns blocos se repetem em várias páginas: ao mudar um deles, mude em todas as cópias (a busca do editor em `site/` acha todas).

| O quê | Onde |
|---|---|
| Texto de uma página | O `index.html` da pasta dela em `site/` (Início: `site/index.html`) |
| Menu, botão "Diagnóstico gratuito" | Cabeçalho (`<header class="cabecalho"`), copiado nas 6 páginas |
| Contatos, lista de serviços e links do rodapé | Rodapé (`<footer class="rodape"`), copiado nas 6 páginas |
| Serviços | Lista da Início, espiral da página Serviços (criativos, sites e identidade visual), rodapé e opções do formulário |
| Opções do formulário | Nas 3 páginas com formulário |
| FAQ | `site/servicos/index.html` |
| Marcas de identidade visual | `site/projetos/index.html` (cada marca é um `<article>`; imagens em `site/identidade/`) |
| Cores, fontes e temas | `site/css/base.css` |
| Estilo de uma parte | `site/css/<parte>.css` (ex.: `faq.css`, `rodape.css`) |
| Animações e comportamento | `site/js/` (a entrada é `motion.js`) |
| Domínio final | `<link rel="canonical">` no `<head>` de cada página |
