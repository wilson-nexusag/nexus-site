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
Repositório: `wendell-nexus/nexus.site`. Branch principal: `main`.

## Cloudflare Workers (deploy automático)
O site é publicado como um Worker só de arquivos estáticos (sem código de servidor). A configuração fica em `wrangler.jsonc`: nome `nexus-site`, pasta `site/` e `site/404.html` para endereços que não existem.

O deploy roda pelo GitHub Actions (`.github/workflows/deploy.yml`):
- Em todo push na `main`: roda `npm run check:regras` e, se passar, publica com `wrangler deploy`.
- Em pull request: roda só o `check:regras` (não publica).
- Também dá para rodar à mão na aba Actions (Deploy > Run workflow).

Configuração única, em Settings > Secrets and variables > Actions do repositório:
- `CLOUDFLARE_ACCOUNT_ID`: o Account ID (painel da Cloudflare, Workers & Pages, coluna da direita).
- `CLOUDFLARE_API_TOKEN`: token criado em My Profile > API Tokens com o modelo "Edit Cloudflare Workers".

Domínio próprio: no painel, Workers & Pages > nexus-site > Settings > Domains & Routes.

## Formulário
O formulário envia para o Formspree: `https://formspree.io/f/xrpkbwpp` (os envios aparecem no painel do Formspree). Ele aparece em duas páginas: `site/index.html` e `site/contato/index.html`. Em cada uma, a URL está em `data-endpoint` e em `action` da tag `<form class="formulario" ...>` (para trocar, mude nas 4 posições).

Com JS, o script (`site/js/motion.js`) envia um `POST` em JSON com os campos `nome`, `whatsapp`, `empresa_projeto` e `servicos` (os serviços marcados numa linha só, separados por vírgula). Todos os campos são obrigatórios: nome, WhatsApp completo (DDD e número, 10 ou 11 dígitos), empresa ou projeto e pelo menos um serviço. Se faltar algo, o envio é bloqueado: cada campo com problema fica destacado, ganha uma mensagem logo abaixo e treme de leve; abaixo do botão aparece "Não foi possível enviar. Preencha todos os campos destacados." e o cursor vai para o primeiro campo a corrigir. As mensagens somem conforme a pessoa corrige. Sem JS, vale o `required` do HTML (o navegador não exige serviço marcado nesse caso). Durante o envio mostra "Enviando…" e trava o botão. No erro, mostra a mensagem abaixo do botão e os dados continuam preenchidos. No sucesso, roda a animação de envio concluído: os campos saem um a um, o formulário encolhe e o símbolo da Nexus se monta com duas ondas saindo dele, seguido da mensagem e do botão "Enviar outra solicitação", que traz o formulário de volta. O painel é o bloco `[data-sucesso]` dentro do `<form>` (copiado nas duas páginas) e o estilo fica no fim de `site/css/formulario.css`. Com "reduzir movimento" ligado no sistema, o painel aparece sem animação. Sem JS, o `action` faz o POST normal e o Formspree mostra a própria página de confirmação. Se `data-endpoint` ficar vazio, o envio mostra "Formulário em configuração".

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
| Chat da Nexus (textos, respostas, número do WhatsApp) | `site/js/chatbot.js`: listas `SERVICOS` e `DUVIDAS`, passos em `PASSOS` e o número em `WHATSAPP` (o mesmo do rodapé: ao trocar um, troque o outro). As respostas de dúvidas repetem o FAQ de `site/servicos/index.html` |
