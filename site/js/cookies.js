/* Aviso de cookies e consentimento (LGPD).
   Na primeira visita, um aviso no canto pergunta se o visitante aceita os cookies opcionais. A escolha fica
   salva neste navegador (localStorage "nexus-cookies") e pode ser mudada a qualquer hora pelo botão
   "Cookies" do rodapé ([data-abrir-cookies]), que abre o painel de preferências.

   Conteúdo de terceiros só carrega com o "sim" da categoria dele:
   - iframe com data-consentimento="midia" e o endereço em data-src (o src fica vazio no HTML);
   - <script type="text/plain" data-consentimento="medicao" data-src="..."> para um rastreador futuro
     (Analytics, Pixel...). Ao instalar um, mude "ativa" da categoria medicao para true abaixo.
   - código que carrega algo por conta própria (o vídeo da Sobre) chama exigir(categoria, caixa).

   Sem JS, nada de terceiros carrega e o aviso não aparece. */

const CHAVE = "nexus-cookies";
const VERSAO = 1; // aumente quando as categorias mudarem, para perguntar de novo

const CATEGORIAS = [
  {
    id: "necessarios", nome: "Necessários", fixa: true, ativa: true,
    texto: "Guardam o tema que você escolheu, sua resposta a este aviso e a conversa do chat enquanto a aba está aberta. Ficam só no seu navegador e não são enviados para ninguém.",
  },
  {
    id: "midia", nome: "Vídeos do YouTube", ativa: true,
    texto: "Mostram os vídeos da Nexus dentro do site. Ao carregar, o YouTube (Google) pode guardar cookies e registrar que você assistiu.",
  },
  {
    id: "medicao", nome: "Medição de visitas", ativa: false,
    texto: "Contam visitas e mostram quais páginas ajudam mais, para melhorarmos o site.",
  },
];
const OPCIONAIS = CATEGORIAS.filter((c) => c.ativa && !c.fixa);

/* Estado salvo */
function ler() {
  try {
    const s = JSON.parse(localStorage.getItem(CHAVE) || "null");
    return s && s.v === VERSAO ? s : null;
  } catch { return null; }
}
let escolha = ler();

function salvar(valores) {
  escolha = { v: VERSAO, quando: new Date().toISOString() };
  OPCIONAIS.forEach((c) => { escolha[c.id] = Boolean(valores[c.id]); });
  try { localStorage.setItem(CHAVE, JSON.stringify(escolha)); } catch { /* sem armazenamento: vale só nesta página */ }
  aplicar();
  window.dispatchEvent(new CustomEvent("nexus:consentimento", { detail: { ...escolha } }));
}

export function temConsentimento(categoria) {
  return Boolean(escolha && escolha[categoria]);
}

/* Libera o que estiver esperando consentimento (iframes e scripts marcados) */
function aplicar() {
  document.querySelectorAll("[data-consentimento]").forEach((el) => {
    const cat = el.dataset.consentimento;
    if (!temConsentimento(cat) || el.dataset.liberado) return;
    el.dataset.liberado = "1";
    if (el.tagName === "SCRIPT") {
      const s = document.createElement("script");
      for (const a of el.attributes) if (!["type", "data-src", "data-consentimento", "data-liberado"].includes(a.name)) s.setAttribute(a.name, a.value);
      if (el.dataset.src) s.src = el.dataset.src;
      else s.textContent = el.textContent;
      el.replaceWith(s);
    } else if (el.dataset.src) {
      el.src = el.dataset.src;
    }
    el.closest("[data-bloqueio]")?.querySelector(".cookies-bloqueio")?.remove();
  });
  // Bloqueios em conteúdo marcado com data-bloqueio="categoria" mostram um aviso no lugar do conteúdo
  document.querySelectorAll("[data-bloqueio]").forEach((caixa) => {
    if (temConsentimento(caixa.dataset.bloqueio)) caixa.querySelector(".cookies-bloqueio")?.remove();
    else if (!caixa.querySelector(".cookies-bloqueio")) caixa.appendChild(criarBloqueio(caixa.dataset.bloqueio, caixa.dataset.bloqueioCompacto !== undefined));
  });
}

const NOMES_BLOQUEIO = { midia: "Este vídeo vem do YouTube, que pode guardar cookies." };

function criarBloqueio(categoria, compacto) {
  const div = document.createElement("div");
  div.className = "cookies-bloqueio" + (compacto ? " compacto" : "");
  div.setAttribute("data-c-cookies", "");
  div.innerHTML = `
    <p data-c-cookies>${NOMES_BLOQUEIO[categoria] || "Este conteúdo depende de cookies de terceiros."}</p>
    <button type="button" class="botao botao-primario" data-c-cookies>Permitir e ver</button>
    <button type="button" class="cookies-link" data-c-cookies>Preferências</button>`;
  const [permitir, prefs] = div.querySelectorAll("button");
  permitir.addEventListener("click", (e) => {
    e.stopPropagation();
    const valores = {};
    OPCIONAIS.forEach((c) => { valores[c.id] = temConsentimento(c.id) || c.id === categoria; });
    salvar(valores);
    fecharAviso();
  });
  prefs.addEventListener("click", (e) => { e.stopPropagation(); abrirPainel(prefs); });
  // cliques no aviso não chegam ao conteúdo de baixo (ex.: a capa do vídeo)
  div.addEventListener("click", (e) => e.stopPropagation());
  return div;
}

/* Para quem carrega conteúdo por conta própria: resolve na hora se já houver consentimento,
   senão mostra o aviso dentro da caixa e resolve quando o visitante permitir. */
export function exigir(categoria, caixa) {
  if (temConsentimento(categoria)) return Promise.resolve();
  return new Promise((resolve) => {
    caixa.dataset.bloqueio = categoria;
    aplicar();
    const ouvir = () => {
      if (!temConsentimento(categoria)) return;
      window.removeEventListener("nexus:consentimento", ouvir);
      delete caixa.dataset.bloqueio;
      resolve();
    };
    window.addEventListener("nexus:consentimento", ouvir);
  });
}

/* Aviso no canto */
let aviso = null;
function mostrarAviso() {
  if (aviso || !OPCIONAIS.length) return;
  aviso = document.createElement("section");
  aviso.className = "cookies-aviso";
  aviso.setAttribute("aria-label", "Aviso de cookies");
  aviso.setAttribute("data-c-cookies", "");
  aviso.innerHTML = `
    <h2 data-c-cookies>Cookies, só com o seu sim</h2>
    <p data-c-cookies>Usamos o mínimo para o site funcionar. Vídeos do YouTube só carregam se você permitir. <a href="/privacidade" data-c-cookies>Política de privacidade</a></p>
    <div class="cookies-acoes" data-c-cookies>
      <button type="button" class="botao botao-contorno" data-aceitar data-c-cookies>Aceitar todos</button>
      <button type="button" class="botao botao-contorno" data-recusar data-c-cookies>Recusar opcionais</button>
      <button type="button" class="cookies-link" data-escolher data-c-cookies>Escolher</button>
    </div>`;
  aviso.querySelector("[data-aceitar]").addEventListener("click", () => { salvar(Object.fromEntries(OPCIONAIS.map((c) => [c.id, true]))); fecharAviso(); });
  aviso.querySelector("[data-recusar]").addEventListener("click", () => { salvar({}); fecharAviso(); });
  aviso.querySelector("[data-escolher]").addEventListener("click", (e) => abrirPainel(e.currentTarget));
  document.body.appendChild(aviso);
  // entra depois de a página assentar (e da tela de carregamento, se houver)
  const entrar = () => requestAnimationFrame(() => aviso?.classList.add("aberto"));
  if (document.documentElement.classList.contains("carregando")) setTimeout(entrar, 2400);
  else setTimeout(entrar, 900);
}
function fecharAviso() {
  if (!aviso) return;
  const a = aviso;
  aviso = null;
  a.classList.remove("aberto");
  setTimeout(() => a.remove(), 700);
}

/* Painel de preferências (dialog modal) */
let painel = null, origem = null;
function abrirPainel(de) {
  origem = de || document.activeElement;
  if (!painel) painel = criarPainel();
  painel.querySelectorAll("input[name]").forEach((i) => { i.checked = temConsentimento(i.name); });
  painel.showModal();
}
function criarPainel() {
  const d = document.createElement("dialog");
  d.className = "cookies-painel";
  d.setAttribute("aria-labelledby", "cookies-painel-titulo");
  d.setAttribute("data-lenis-prevent", "");
  d.setAttribute("data-c-cookies", "");
  const linhas = CATEGORIAS.filter((c) => c.ativa).map((c) => `
      <label class="cookies-categoria" data-c-cookies>
        <span class="cookies-marca" data-c-cookies>
          <input type="checkbox" ${c.fixa ? "checked disabled" : `name="${c.id}"`} data-c-cookies>
          <span aria-hidden="true" data-c-cookies></span>
        </span>
        <span data-c-cookies>
          <strong data-c-cookies>${c.nome}${c.fixa ? ' <em data-c-cookies>sempre ligados</em>' : ""}</strong>
          <small data-c-cookies>${c.texto}</small>
        </span>
      </label>`).join("");
  d.innerHTML = `
    <form method="dialog" data-c-cookies>
      <h2 id="cookies-painel-titulo" data-c-cookies>Preferências de cookies</h2>
      <p class="cookies-intro" data-c-cookies>Escolha o que pode ser usado neste navegador. Você muda isso quando quiser pelo link Cookies, no rodapé. Detalhes na <a href="/privacidade" data-c-cookies>política de privacidade</a>.</p>
      <div class="cookies-lista" data-c-cookies>${linhas}</div>
      <div class="cookies-acoes" data-c-cookies>
        <button type="submit" value="salvar" class="botao botao-primario" data-c-cookies>Salvar escolhas</button>
        <button type="submit" value="todos" class="botao botao-contorno" data-c-cookies>Aceitar todos</button>
      </div>
      <button type="submit" value="fechar" class="cookies-fechar" aria-label="Fechar sem salvar" data-c-cookies>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" data-c-cookies><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" data-c-cookies/></svg>
      </button>
    </form>`;
  d.addEventListener("close", () => {
    const acao = d.returnValue;
    d.returnValue = "";
    if (acao === "salvar" || acao === "todos") {
      const valores = {};
      d.querySelectorAll("input[name]").forEach((i) => { valores[i.name] = acao === "todos" || i.checked; });
      salvar(valores);
      fecharAviso();
    }
    origem?.focus?.({ preventScroll: true });
  });
  // clique fora do quadro fecha
  d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
  document.body.appendChild(d);
  return d;
}

export function iniciarCookies() {
  document.querySelectorAll("[data-abrir-cookies]").forEach((b) => {
    b.hidden = false;
    b.addEventListener("click", (e) => { e.preventDefault(); abrirPainel(b); });
  });
  aplicar();
  if (!escolha) mostrarAviso();
}
