// Chat da Nexus: conversa guiada que tira dúvidas e leva o visitante ao WhatsApp com um resumo pronto.
// Sem servidor: as respostas ficam neste arquivo, a conversa fica salva na aba (sessionStorage)
// e continua quando a pessoa troca de página. Estilo em css/chatbot.css. Sem JS, o chat não aparece
// e o WhatsApp continua no rodapé.

const WHATSAPP = "556192985392"; // o mesmo número do rodapé
const CHAVE = "nexus-chat";
const CHAVE_CONVITE = "nexus-chat-convite";
const ATRIBUTO = "data-c-chatbot";

/* Serviços (mesmos nomes e subtítulos de docs/servicos.md). Cada um faz uma pergunta de triagem
   e a resposta vai no resumo para o WhatsApp. Textos provisórios. */
const SERVICOS = [
  {
    id: "sites", nome: "Criação de sites",
    sub: "Sites rápidos, bonitos e feitos para converter.",
    pergunta: "Qual é o seu caso?",
    respostas: ["Quero o meu primeiro site", "Quero refazer o site atual", "Preciso de uma página de vendas"],
    link: { r: "Ver os modelos antes", href: "/projetos/" },
  },
  {
    id: "trafego", nome: "Tráfego pago",
    sub: "Anúncios que encontram quem já está procurando por você.",
    pergunta: "Você já anuncia hoje?",
    respostas: ["Já anuncio e quero resultado melhor", "Ainda não anuncio"],
  },
  {
    id: "identidade", nome: "Identidade visual",
    sub: "Uma marca que se reconhece de longe e se lembra depois.",
    pergunta: "Em que ponto está a sua marca?",
    respostas: ["Vou criar do zero", "Quero renovar a que já tenho"],
    link: { r: "Ver marcas que criamos", href: "/projetos/" },
  },
  {
    id: "criativos", nome: "Criativos",
    sub: "Peças que param o scroll e contam a sua história.",
    pergunta: "Para onde vão as peças?",
    respostas: ["Para as redes sociais", "Para anúncios", "Para os dois"],
  },
  {
    id: "redes", nome: "Gestão de redes sociais",
    sub: "Presença constante, com cara de marca e não de improviso.",
    pergunta: "Como estão as suas redes hoje?",
    respostas: ["Paradas ou sem ritmo", "Ativas, mas quero crescer"],
  },
  {
    id: "marketing", nome: "Marketing digital",
    sub: "Estratégia que liga todos os canais num só objetivo.",
    pergunta: "Qual é o objetivo principal agora?",
    respostas: ["Vender mais", "Ficar mais conhecido", "Organizar os canais"],
  },
  {
    id: "chatbots", nome: "Softwares e chatbots",
    sub: "Automação que atende, qualifica e organiza por você.",
    extra: "Este chat aqui, por exemplo, é um deles.",
    pergunta: "O que você quer automatizar?",
    respostas: ["O atendimento", "Processos internos", "Ainda não sei, quero ideias"],
  },
  {
    id: "pacote", nome: "Pacote completo",
    sub: "Marca, site, tráfego e conteúdo conectados num só plano.",
    pergunta: "Você está começando agora ou já tem uma operação rodando?",
    respostas: ["Estou começando agora", "Já tenho uma operação"],
  },
];

/* Dúvidas: as mesmas respostas do FAQ da página Serviços (site/servicos/index.html), mais a de valores */
const DUVIDAS = [
  { id: "valor", p: "Quanto custa?", r: "O valor depende do escopo de cada projeto. Depois de entender o seu caso, a equipe monta uma proposta sob medida." },
  { id: "prazo", p: "Quanto tempo leva para um site ficar pronto?", r: "Depende do tamanho do projeto. Depois do diagnóstico, enviamos um cronograma com cada etapa." },
  { id: "diagnostico", p: "Como funciona o diagnóstico gratuito?", r: "Você conta do que precisa, nós analisamos a sua presença digital e marcamos uma conversa para mostrar oportunidades e próximos passos.", extra: { r: "Quero o diagnóstico", ir: "nome", set: { interesse: "Diagnóstico gratuito" } } },
  { id: "juntos", p: "Preciso contratar todos os serviços juntos?", r: "Não. Você pode começar por um serviço e somar outros depois. O pacote completo existe para quem quer tudo conectado desde o início." },
  { id: "cidade", p: "Vocês atendem empresas de qualquer cidade?", r: "Sim. Todo o processo pode ser feito de forma remota, com reuniões online e acompanhamento pelo WhatsApp." },
  { id: "verba", p: "O investimento em anúncios está incluso?", r: "Não. A verba de anúncios é paga direto às plataformas. Nós cuidamos da estratégia, da criação e da gestão." },
  { id: "arquivos", p: "Eu fico com os arquivos da minha marca e do meu site?", r: "Sim. Ao final do projeto, todos os arquivos e acessos são entregues a você." },
];

/* Entender o que a pessoa escreveu: palavras-chave simples, sem acento e em minúsculas.
   A ordem importa: "investimento em anúncio" é dúvida de verba, não pedido de tráfego. */
const INTENCOES = [
  { faq: "verba", re: /(verba|investimento).*(anunc|ads|trafego)|(anunc|ads|trafego).*(verba|incluso|incluid)/ },
  { faq: "valor", re: /(quanto (custa|cobra|fica|sai)|preco|valor|orcamento|investimento|caro|barato)/ },
  { faq: "prazo", re: /(prazo|quanto tempo|demora|fica pronto|quando fica|entrega)/ },
  { faq: "cidade", re: /(cidade|remot|online|estado|onde voces|onde fica|presencial|atendem)/ },
  { faq: "diagnostico", re: /diagnostic/ },
  { faq: "arquivos", re: /(arquivo|acessos|fico com|propriedade|codigo fonte)/ },
  { faq: "juntos", re: /(todos os servicos|tudo junto|juntos)/ },
  { equipe: true, re: /(whats|zap|humano|atendente|pessoa|equipe|ligar|telefone|contato)/ },
  { servico: "chatbots", re: /(chatbot|\bbot\b|automa|software|sistema|aplicativo|\bapp\b|crm)/ },
  { servico: "trafego", re: /(trafego|anunc|\bads\b|impulsion|campanha|google|meta|facebook ads)/ },
  { servico: "redes", re: /(rede social|redes|instagram|insta\b|tiktok|social media|feed|seguidor)/ },
  { servico: "identidade", re: /(logo|marca|identidade|branding|manual)/ },
  { servico: "sites", re: /(site|pagina|landing|loja virtual|e-?commerce|dominio)/ },
  { servico: "criativos", re: /(criativ|\bposts?\b|\barte|banner|pecas?\b|video|reels|design)/ },
  { servico: "marketing", re: /(marketing|estrateg|funil|vender|vendas|cliente)/ },
  { servico: "pacote", re: /(pacote|completo|tudo)/ },
  { oi: true, re: /^(oi+|ola|opa|e ai|bom dia|boa tarde|boa noite|hey|hello)\b/ },
];

const normalizar = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const entender = (t) => INTENCOES.find((i) => i.re.test(normalizar(t))) || null;
const servico = (id) => SERVICOS.find((s) => s.id === id);

function formatarNome(t) {
  const limpo = t.replace(/^(meu nome (e|é)|me chamo|sou (o|a)|aqui (e|é)( o| a)?|pode me chamar de)\s+/i, "").replace(/[^\p{L}\s'-]/gu, "").trim();
  return limpo.split(/\s+/).slice(0, 3).map((p) => p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()).join(" ").slice(0, 40);
}

/* Os passos da conversa. Cada passo devolve as falas da Nexus, as opções e se espera texto (nome ou livre). */
const voltar = { r: "Voltar ao início", ir: "inicio", leve: true };
const PASSOS = {
  inicio: (c) => ({
    msgs: [c.nome ? `Oi de novo, ${c.nome}! Aqui é a Nexus.` : "Oi! Aqui é a Nexus.", "O que podemos fazer por você?"],
    opcoes: [
      { r: "Serviços", ir: "servicos" },
      { r: "Dúvidas", ir: "duvidas" },
      { r: "Outro assunto", ir: "outro" },
      { r: "Falar com a equipe", ir: "nome", set: { interesse: "Falar com a equipe", detalhe: "" } },
    ],
  }),
  servicos: () => ({
    msgs: ["Qual dessas frentes você quer movimentar?"],
    grade: true,
    opcoes: [...SERVICOS.map((s) => ({ r: s.nome, ir: `servico:${s.id}` })), voltar],
  }),
  servico: (c, id) => {
    const s = servico(id);
    return {
      msgs: [s.sub, ...(s.extra ? [s.extra] : []), s.pergunta],
      opcoes: [
        ...s.respostas.map((r) => ({ r, ir: "nome", set: { interesse: s.nome, detalhe: r } })),
        ...(s.link ? [{ r: s.link.r, href: s.link.href, leve: true }] : []),
        { r: "Ver outros serviços", ir: "servicos", leve: true },
      ],
    };
  },
  confirmar: (c, id) => ({
    msgs: [`Pelo que entendi, é sobre ${servico(id).nome.toLowerCase()}. Acertei?`],
    opcoes: [
      { r: "Isso mesmo", ir: `servico:${id}` },
      { r: "Não, é outra coisa", ir: "nome", set: { interesse: "Outro assunto" } },
    ],
  }),
  duvidas: () => ({
    msgs: ["Escolha uma pergunta ou escreva a sua do seu jeito."],
    opcoes: [...DUVIDAS.map((d) => ({ r: d.p, ir: `faq:${d.id}` })), voltar],
  }),
  faq: (c, id) => {
    const d = DUVIDAS.find((x) => x.id === id);
    return {
      msgs: [d.r, "Posso ajudar com mais alguma coisa?"],
      opcoes: [
        ...(d.extra ? [d.extra] : []),
        { r: "Outra dúvida", ir: "duvidas" },
        { r: "Ver os serviços", ir: "servicos" },
        { r: "Falar com a equipe", ir: "nome", set: { interesse: `Dúvida: ${d.p}`, detalhe: "" } },
      ],
    };
  },
  outro: () => ({
    msgs: ["Pode escrever do seu jeito. Em poucas palavras, do que você precisa?"],
    esperando: "livre",
    opcoes: [voltar],
  }),
  nome: (c) => c.nome !== undefined ? PASSOS.resumo(c) : {
    msgs: ["Anotado. Para a equipe já chegar sabendo, como posso te chamar?"],
    esperando: "nome",
    opcoes: [{ r: "Prefiro não dizer", ir: "resumo", set: { nome: "" }, leve: true }],
  },
  resumo: (c) => ({
    msgs: [
      c.nome ? `Prontinho, ${c.nome}. Este é o resumo que vai para a equipe:` : "Prontinho. Este é o resumo que vai para a equipe:",
      { tipo: "resumo", dados: { nome: c.nome || "", interesse: c.interesse || "Falar com a equipe", detalhe: c.detalhe || "" } },
    ],
    opcoes: [{ r: "Mudar algo", ir: "inicio", set: { interesse: "", detalhe: "" }, leve: true }],
  }),
};

function montarPasso(id, c) {
  const [base, arg] = id.split(":");
  try { return (PASSOS[base] || PASSOS.inicio)(c, arg); } catch { return PASSOS.inicio(c); }
}

function linkWhatsApp(d) {
  const linhas = ["Olá, Nexus! Vim pelo chat do site."];
  if (d.nome) linhas.push(`Nome: ${d.nome}`);
  linhas.push(`Assunto: ${d.interesse}`);
  if (d.detalhe) linhas.push(`Detalhe: ${d.detalhe}`);
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(linhas.join("\n"))}`;
}

/* Desenhos próprios: o símbolo da Nexus (mesma geometria do favicon) e os ícones da conversa */
const SIMBOLO = `<svg class="cb-simbolo" viewBox="-100 -100 200 200" aria-hidden="true">
  <path class="cb-ligacoes" pathLength="8" d="M-43.8 -43.8L0 -84M43.8 -43.8L0 -84M43.8 -43.8L62 0M43.8 43.8L62 0M43.8 43.8L0 72M-43.8 43.8L0 72M-43.8 43.8L-46 0M-43.8 -43.8L-46 0"/>
  <g class="cb-x"><path transform="rotate(45)" d="M0 -62C0 -4.34 4.34 0 62 0C4.34 0 0 4.34 0 62C0 4.34 -4.34 0 -62 0C-4.34 0 0 -4.34 0 -62Z"/><circle class="cb-furo" r="8"/></g>
  <circle class="cb-p cb-p-topo" cx="0" cy="-84" r="14"/><circle class="cb-p cb-p-dir" cx="62" cy="0" r="14"/>
  <circle class="cb-p cb-p-base" cx="0" cy="72" r="14"/><circle class="cb-p cb-p-esq" cx="-46" cy="0" r="14"/>
</svg>`;
const ICONE_ENVIAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h13M13 6.5 18.5 12 13 17.5"/></svg>`;
const ICONE_FECHAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>`;
const ICONE_RECOMECAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.5 12a6.5 6.5 0 1 0 2-4.7"/><path d="M5 4.5v3.6h3.6"/></svg>`;
const ICONE_WHATS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 19.8l1.1-3.9A8.3 8.3 0 1 1 8.4 19l-4.2.8Z"></path><path d="M9.2 8.4c.3-.5.8-.5 1-.1l.7 1.6c.1.3 0 .6-.2.8l-.5.5c.6 1.2 1.5 2.1 2.7 2.7l.5-.5c.2-.2.5-.3.8-.2l1.6.7c.4.2.4.7-.1 1-.9.7-2.2.8-3.4.2a8 8 0 0 1-3.6-3.6c-.6-1.2-.5-2.5.2-3.4Z"></path></svg>`;

/* Cria um elemento já marcado com o atributo da parte (o CSS só vale para ele) */
function el(tag, classe, html) {
  const n = document.createElement(tag);
  if (classe) n.className = classe;
  if (html) n.innerHTML = html;
  marcar(n);
  return n;
}
function marcar(n) {
  n.setAttribute(ATRIBUTO, "");
  n.querySelectorAll("*").forEach((f) => f.setAttribute(ATRIBUTO, ""));
  return n;
}

function ler() {
  try { return JSON.parse(sessionStorage.getItem(CHAVE)) || null; } catch { return null; }
}

/* Som de mensagem nova: um "ploc" curto de bolha, geradas pelo navegador (Web Audio), sem arquivo
   nem serviço de fora. O navegador só deixa tocar som depois que a pessoa interage com a página
   (clique, toque ou tecla): antes disso o convite aparece em silêncio. */
let audio = null;
function contextoDeAudio() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audio) try { audio = new Ctx(); } catch { return null; }
  return audio;
}
// Na primeira interação, destrava o áudio para os próximos convites (voltar/avançar, nova visita ao chat)
["pointerdown", "keydown"].forEach((ev) =>
  window.addEventListener(ev, () => { const c = contextoDeAudio(); if (c && c.state === "suspended") c.resume().catch(() => {}); }, { once: true, capture: true }),
);
export function tocarAvisoMensagem() {
  if (document.visibilityState !== "visible") return;
  const c = contextoDeAudio();
  if (!c) return;
  const tocar = () => {
    if (c.state !== "running") return;
    // "Ploc" de bolha: um tom que sobe rápido e some, seguido de um eco mais agudo e mais baixo
    const agora = c.currentTime;
    [[420, 980, 0, 0.16], [620, 1400, 0.07, 0.06]].forEach(([de, ate, atraso, pico]) => {
      const osc = c.createOscillator();
      const vol = c.createGain();
      osc.type = "sine";
      const t = agora + atraso;
      osc.frequency.setValueAtTime(de, t);
      osc.frequency.exponentialRampToValueAtTime(ate, t + 0.07);
      vol.gain.setValueAtTime(0.0001, t);
      vol.gain.exponentialRampToValueAtTime(pico, t + 0.008);
      vol.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(vol).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  };
  if (c.state === "running") return tocar();
  // Sem interação ainda, o resume() fica esperando o primeiro clique: aí já passou a hora do aviso
  const pedido = performance.now();
  c.resume().then(() => { if (performance.now() - pedido < 600) tocar(); }, () => {});
}

export function iniciarChatbot(reduzido) {
  if (document.querySelector(".cb-lancador")) return;

  let estado = ler() || { historico: [], passo: null, ctx: {}, esperando: null, aberto: false };
  let ocupado = false;
  let rodada = 0; // muda ao recomeçar, para cancelar falas que ainda estavam "sendo digitadas"

  const salvar = () => {
    try { sessionStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* aba anônima sem espaço: segue sem salvar */ }
  };

  /* Estrutura */
  const lancador = el("button", "cb-lancador", `<span class="cb-rotulo">Fale com a Nexus</span><span class="cb-marca">${SIMBOLO}</span>`);
  lancador.type = "button";
  lancador.setAttribute("aria-expanded", "false");
  lancador.setAttribute("aria-controls", "cb-painel");
  lancador.setAttribute("aria-label", "Abrir conversa com a Nexus");

  const painel = el("section", "cb-painel", `
    <header class="cb-topo">
      <div class="cb-luz" aria-hidden="true"></div>
      <div class="cb-id">
        <img class="so-escuro" src="/brand/logotipo-colorido-claro.svg" alt="nexusag" width="112" height="40">
        <img class="so-claro" src="/brand/logotipo-colorido-escuro.svg" alt="nexusag" width="112" height="40">
        <p>Tire dúvidas ou siga para o WhatsApp</p>
      </div>
      <button type="button" class="cb-acao cb-recomecar" aria-label="Recomeçar a conversa" title="Recomeçar">${ICONE_RECOMECAR}</button>
      <button type="button" class="cb-acao cb-fechar" aria-label="Fechar conversa" title="Fechar">${ICONE_FECHAR}</button>
    </header>
    <div class="cb-conversa" role="log" aria-live="polite" aria-label="Mensagens" data-lenis-prevent></div>
    <form class="cb-campo" autocomplete="off">
      <label class="sr-only" for="cb-texto">Sua mensagem</label>
      <input id="cb-texto" type="text" maxlength="280" placeholder="Escreva sua mensagem" enterkeyhint="send">
      <button type="submit" class="cb-enviar" aria-label="Enviar">${ICONE_ENVIAR}</button>
    </form>`);
  painel.id = "cb-painel";
  painel.setAttribute("role", "dialog");
  painel.setAttribute("aria-label", "Conversa com a Nexus");
  painel.hidden = true;

  const convite = el("div", "cb-convite", `
    <button type="button" class="cb-convite-abrir"><svg class="cb-convite-pontos" viewBox="-30 -30 60 60" aria-hidden="true"><circle class="cb-p-topo" cx="0" cy="-19" r="7"/><circle class="cb-p-dir" cx="19" cy="0" r="7"/><circle class="cb-p-base" cx="0" cy="19" r="7"/><circle class="cb-p-esq" cx="-19" cy="0" r="7"/></svg><span class="cb-convite-texto">Oi! Posso te ajudar a encontrar o serviço certo?</span></button>
    <button type="button" class="cb-convite-fechar" aria-label="Dispensar">${ICONE_FECHAR}</button>`);
  convite.hidden = true;

  document.body.append(painel, convite, lancador);

  const conversa = painel.querySelector(".cb-conversa");
  const form = painel.querySelector(".cb-campo");
  const entrada = painel.querySelector("#cb-texto");
  const enviar = painel.querySelector(".cb-enviar");

  const rolarFim = () => {
    requestAnimationFrame(() => conversa.scrollTo({ top: conversa.scrollHeight, behavior: reduzido ? "auto" : "smooth" }));
  };

  /* Mensagens */
  function desenharMensagem(m, animar) {
    const linha = el("div", `cb-linha cb-de-${m.de}`);
    if (!animar) linha.classList.add("cb-parado");
    const anterior = [...conversa.querySelectorAll(".cb-linha:not(.cb-digitando)")].at(-1);
    const continua = anterior && anterior.classList.contains(`cb-de-${m.de}`);
    if (m.de === "nexus" && !continua) linha.append(el("span", "cb-avatar", SIMBOLO));
    if (continua) linha.classList.add("cb-seguida");

    const c = m.conteudo;
    if (typeof c === "string") {
      const b = el("p", "cb-bolha");
      b.textContent = c;
      linha.append(b);
    } else if (c.tipo === "link") {
      const b = el("p", "cb-bolha");
      b.textContent = c.texto + " ";
      const a = el("a", "cb-link");
      a.href = c.href;
      a.textContent = c.rotulo;
      b.append(a);
      linha.append(b);
    } else if (c.tipo === "resumo") {
      const d = c.dados;
      const card = el("div", "cb-bolha cb-resumo");
      const lista = el("dl");
      for (const [rotulo, valor] of [["Nome", d.nome], ["Assunto", d.interesse], ["Detalhe", d.detalhe]]) {
        if (!valor) continue;
        const item = el("div");
        const dt = el("dt"); dt.textContent = rotulo;
        const dd = el("dd"); dd.textContent = valor;
        item.append(dt, dd);
        lista.append(item);
      }
      const botao = el("a", "cb-whats", `${ICONE_WHATS}<span>Continuar no WhatsApp</span>`);
      botao.href = linkWhatsApp(d);
      botao.target = "_blank";
      botao.rel = "noopener";
      card.append(lista, botao);
      linha.append(card);
    }
    conversa.append(linha);
  }

  function registrar(de, conteudo) {
    const m = { de, conteudo };
    estado.historico.push(m);
    if (estado.historico.length > 80) estado.historico.splice(0, estado.historico.length - 80);
    salvar();
    desenharMensagem(m, true);
    rolarFim();
  }

  const pausa = (ms) => new Promise((r) => setTimeout(r, ms));

  async function nexusFala(conteudo, minhaRodada) {
    const tamanho = typeof conteudo === "string" ? conteudo.length : 40;
    // "Digitando": os quatro pontos do símbolo, em losango, acendem na ordem da marca
    const digitando = el("div", "cb-linha cb-de-nexus cb-digitando", `<span class="cb-avatar">${SIMBOLO}</span><span class="cb-bolha"><span class="sr-only">Nexus está digitando</span><svg class="cb-pontos" viewBox="-30 -30 60 60" aria-hidden="true"><circle class="cb-p-topo" cx="0" cy="-19" r="7"/><circle class="cb-p-dir" cx="19" cy="0" r="7"/><circle class="cb-p-base" cx="0" cy="19" r="7"/><circle class="cb-p-esq" cx="-19" cy="0" r="7"/></svg></span>`);
    conversa.append(marcar(digitando));
    rolarFim();
    await pausa(reduzido ? 250 : Math.min(1250, Math.max(480, 300 + tamanho * 13)));
    digitando.remove();
    if (minhaRodada !== rodada) return false;
    registrar("nexus", conteudo);
    if (!painel.hidden) tocarAvisoMensagem(); // o mesmo som do convite, a cada resposta que chega
    return true;
  }

  /* Opções do passo atual */
  function limparOpcoes() {
    conversa.querySelectorAll(".cb-opcoes").forEach((o) => o.remove());
  }

  function desenharOpcoes(passo, animar) {
    limparOpcoes();
    if (!passo.opcoes?.length) return;
    const caixa = el("div", `cb-opcoes${passo.grade ? " cb-grade" : ""}${animar ? "" : " cb-parado"}`);
    passo.opcoes.forEach((o, i) => {
      const b = el(o.href ? "a" : "button", `cb-opcao${o.leve ? " cb-leve" : ""}`);
      b.textContent = o.r;
      b.style.setProperty("--i", i);
      if (o.href) {
        b.href = o.href;
        b.addEventListener("click", () => {
          estado.historico.push({ de: "eu", conteudo: o.r });
          salvar();
        });
      } else {
        b.type = "button";
        b.addEventListener("click", () => escolher(o));
      }
      caixa.append(b);
    });
    conversa.append(caixa);
    rolarFim();
  }

  function ajustarCampo() {
    const e = estado.esperando;
    entrada.placeholder = e === "nome" ? "Seu nome" : e === "livre" ? "Escreva aqui do seu jeito" : "Escreva sua mensagem";
    painel.classList.toggle("cb-pedindo", Boolean(e));
  }

  async function ir(id, antes = []) {
    const minhaRodada = rodada;
    ocupado = true;
    enviar.disabled = true;
    limparOpcoes();
    const passo = montarPasso(id, estado.ctx);
    estado.passo = id;
    estado.esperando = passo.esperando || null;
    salvar();
    ajustarCampo();
    for (const fala of [...antes, ...passo.msgs]) {
      if (!(await nexusFala(fala, minhaRodada))) return;
    }
    ocupado = false;
    enviar.disabled = false;
    desenharOpcoes(passo, true);
    if (passo.esperando && window.matchMedia("(pointer: fine)").matches) entrada.focus({ preventScroll: true });
  }

  function escolher(o) {
    if (ocupado) return;
    registrar("eu", o.r);
    if (o.set) Object.assign(estado.ctx, o.set);
    ir(o.ir);
  }

  function textoLivre(t) {
    registrar("eu", t);
    const c = estado.ctx;
    if (estado.esperando === "nome") {
      c.nome = formatarNome(t);
      return ir("resumo");
    }
    const i = entender(t);
    if (estado.esperando === "livre") {
      c.detalhe = t;
      if (i?.servico) return ir(`confirmar:${i.servico}`);
      if (i?.faq) return ir(`faq:${i.faq}`);
      c.interesse = "Outro assunto";
      return ir("nome", ["Entendi. A equipe vai olhar isso com atenção."]);
    }
    if (i?.servico) return ir(`servico:${i.servico}`, [`Boa, vamos falar de ${servico(i.servico).nome.toLowerCase()}.`]);
    if (i?.faq) return ir(`faq:${i.faq}`);
    if (i?.oi) return ir("inicio");
    if (i?.equipe) {
      c.interesse = c.interesse || "Falar com a equipe";
      return ir("nome", ["Claro. Vou te passar para a equipe pelo WhatsApp."]);
    }
    c.interesse = "Outro assunto";
    c.detalhe = t;
    return ir("nome", ["Essa eu prefiro deixar com a equipe, que responde certinho."]);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const t = entrada.value.trim();
    if (!t || ocupado) return;
    entrada.value = "";
    textoLivre(t.slice(0, 280));
  });

  /* Depois do clique no WhatsApp, a Nexus confirma uma vez */
  conversa.addEventListener("click", (e) => {
    if (!e.target.closest(".cb-whats") || estado.ctx.enviado) return;
    estado.ctx.enviado = true;
    salvar();
    setTimeout(() => nexusFala("Abrimos o WhatsApp em outra aba. Se quiser mudar algo, é só continuar por aqui.", rodada), 600);
  });

  /* Abrir e fechar */
  function abrir() {
    if (!painel.hidden) return;
    esconderConvite(false); // abrir não é dispensar: ao fechar e trocar de página, o convite volta
    painel.hidden = false;
    void painel.offsetWidth; // aplica o estado fechado antes, para o círculo abrir com transição
    painel.classList.add("cb-aberto");
    lancador.classList.add("cb-aberto");
    lancador.setAttribute("aria-expanded", "true");
    lancador.setAttribute("aria-label", "Fechar conversa com a Nexus");
    estado.aberto = true;
    salvar();
    if (!estado.passo) ir("inicio");
    rolarFim();
    if (window.matchMedia("(pointer: fine)").matches) setTimeout(() => entrada.focus({ preventScroll: true }), 300);
  }

  function fechar(devolverFoco = true) {
    if (painel.hidden) return;
    painel.classList.remove("cb-aberto");
    lancador.classList.remove("cb-aberto");
    lancador.setAttribute("aria-expanded", "false");
    lancador.setAttribute("aria-label", "Abrir conversa com a Nexus");
    estado.aberto = false;
    salvar();
    setTimeout(() => { if (!painel.classList.contains("cb-aberto")) painel.hidden = true; }, reduzido ? 0 : 420);
    if (devolverFoco) lancador.focus({ preventScroll: true });
  }

  lancador.addEventListener("click", () => (painel.hidden ? abrir() : fechar()));
  painel.querySelector(".cb-fechar").addEventListener("click", () => fechar());
  painel.querySelector(".cb-recomecar").addEventListener("click", () => {
    rodada++;
    const nome = estado.ctx.nome;
    estado = { historico: [], passo: null, ctx: nome !== undefined ? { nome } : {}, esperando: null, aberto: true };
    conversa.replaceChildren();
    ir("inicio");
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !painel.hidden) fechar();
  });

  /* Convite: aparece logo que a página carrega, sempre que o chat estiver fechado.
     Só deixa de aparecer nesta visita se a pessoa dispensar no X. */
  // Tempos da animação (o desenho fica em css/chatbot.css): saída de 0,42s, "digitando" de 0,75s na entrada
  let tempoConvite = [];
  const limparTempos = () => { tempoConvite.forEach(clearTimeout); tempoConvite = []; };

  function esconderConvite(dispensou) {
    if (dispensou) try { sessionStorage.setItem(CHAVE_CONVITE, "1"); } catch { /* sem armazenamento */ }
    if (convite.hidden) return;
    limparTempos();
    convite.classList.remove("cb-visivel", "cb-pensando");
    lancador.classList.remove("cb-chamando");
    tempoConvite.push(setTimeout(() => (convite.hidden = true), reduzido ? 300 : 480));
  }
  convite.querySelector(".cb-convite-abrir").addEventListener("click", abrir);
  convite.querySelector(".cb-convite-fechar").addEventListener("click", () => esconderConvite(true));
  function mostrarConvite() {
    try { if (sessionStorage.getItem(CHAVE_CONVITE) === "1") return; } catch { /* sem armazenamento */ }
    if (!painel.hidden || convite.classList.contains("cb-visivel")) return;
    convite.querySelector(".cb-convite-texto").textContent = estado.historico.length
      ? "Quer continuar de onde parou?"
      : "Oi! Posso te ajudar a encontrar o serviço certo?";
    limparTempos();
    convite.hidden = false;
    if (!reduzido) convite.classList.add("cb-pensando");
    void convite.offsetWidth; // aplica o estado de saída antes, para a entrada ter transição
    convite.classList.add("cb-visivel");
    if (reduzido) return tocarAvisoMensagem();
    lancador.classList.add("cb-chamando");
    tempoConvite.push(
      // O som entra junto com o texto, quando o "digitando" vira mensagem
      setTimeout(() => { convite.classList.remove("cb-pensando"); tocarAvisoMensagem(); }, 750),
      setTimeout(() => lancador.classList.remove("cb-chamando"), 950),
    );
  }
  // Não espera o "load" (imagens e o vídeo do YouTube podem demorar): sai logo depois que o chat é montado
  setTimeout(mostrarConvite, reduzido ? 0 : 700);
  // Voltar/avançar do navegador restaura a página da memória sem rodar o JS de novo: mostra o convite outra vez
  window.addEventListener("pageshow", (e) => { if (e.persisted) setTimeout(mostrarConvite, 400); });

  /* Conversa salva: redesenha o histórico e as opções do passo em que parou */
  if (estado.historico.length) {
    estado.historico.forEach((m) => desenharMensagem(m, false));
    if (estado.passo) {
      const passo = montarPasso(estado.passo, estado.ctx);
      desenharOpcoes(passo, false);
      ajustarCampo();
    }
  }
  if (estado.aberto) {
    painel.hidden = false;
    painel.classList.add("cb-aberto", "cb-sem-transicao");
    lancador.classList.add("cb-aberto");
    lancador.setAttribute("aria-expanded", "true");
    lancador.setAttribute("aria-label", "Fechar conversa com a Nexus");
    conversa.scrollTop = conversa.scrollHeight;
    requestAnimationFrame(() => requestAnimationFrame(() => painel.classList.remove("cb-sem-transicao")));
    if (!estado.passo) ir("inicio");
  }
}
