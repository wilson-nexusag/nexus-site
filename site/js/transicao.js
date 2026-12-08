// Troca de página "Ligação": a tela se fecha num X nas cores do símbolo a partir do ponto do clique,
// mostra o nome da página de destino e se abre do mesmo ponto na página nova. Estilos em site/css/transicao.css.
// Sem JS, ou com movimento reduzido, os links navegam normalmente.
const CHAVE = "nexus-transicao";
const LADOS = ["topo", "direita", "base", "esquerda"]; // sentido horário, como os pontos do símbolo
const FECHAR = "cubic-bezier(0.76, 0, 0.24, 1)";
const ABRIR = "cubic-bezier(0.65, 0, 0.15, 1)";

// Para onde cada triângulo sai (px), dado o vértice (cx, cy): até a ponta passar da borda do seu lado
const fora = (lado, cx, cy) => {
  const w = innerWidth, h = innerHeight, f = 4;
  if (lado === "topo") return `translate3d(0, ${-(cy + f)}px, 0)`;
  if (lado === "direita") return `translate3d(${w - cx + f}px, 0, 0)`;
  if (lado === "base") return `translate3d(0, ${h - cy + f}px, 0)`;
  return `translate3d(${-(cx + f)}px, 0, 0)`;
};

const montar = (rotulo, cx, cy) => {
  const el = document.createElement("div");
  el.className = "transicao";
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("data-c-transicao", "");
  el.style.setProperty("--cx", `${cx}px`);
  el.style.setProperty("--cy", `${cy}px`);
  const criar = (classe, pai = el, tag = "div") => {
    const n = document.createElement(tag);
    n.className = classe;
    n.setAttribute("data-c-transicao", "");
    pai.append(n);
    return n;
  };
  const cores = LADOS.map((l) => criar(`lado cor ${l}`));
  const fundos = LADOS.map((l) => criar(`lado fundo ${l}`));
  criar("chapa");
  const texto = criar("rotulo", el, "p");
  const letras = [...rotulo].map((c) => {
    const s = criar("letra", texto, "span");
    s.textContent = c;
    return s;
  });
  document.body.append(el);
  return { el, cores, fundos, letras };
};

// Nome que aparece no meio: data-transicao do link, o item do menu com o mesmo endereço,
// o título do cartão (projetos), o aria-label ou o texto curto do próprio link
const nomeDoLink = (a, url) => {
  if (a.dataset.transicao) return a.dataset.transicao;
  const caminho = url.pathname.replace(/\/+$/, "") || "/";
  for (const m of document.querySelectorAll("#menu-principal a[href]")) {
    const mu = new URL(m.href);
    if ((mu.pathname.replace(/\/+$/, "") || "/") === caminho) return m.textContent.trim();
  }
  const forte = a.querySelector("strong")?.textContent.trim();
  if (forte) return forte;
  const texto = (a.getAttribute("aria-label") || a.textContent).replace(/\s+/g, " ").trim();
  if (texto && texto.length <= 24 && !texto.includes(",")) return texto;
  return "nexusag";
};

const ehNavegacaoInterna = (e, a) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  if (!a || a.hasAttribute("download") || a.hasAttribute("data-sem-transicao")) return null;
  if (a.target && a.target !== "_self") return null;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return null;
  if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) && !url.pathname.endsWith(".html")) return null;
  // mesmo endereço (âncora ou a própria página): fica com o comportamento normal
  const semBarra = (p) => p.replace(/\/+$/, "") || "/";
  if (semBarra(url.pathname) === semBarra(location.pathname) && url.search === location.search) return null;
  return url;
};

export function iniciarTransicao(lenis, reduzido) {
  const raiz = document.documentElement;
  let salvo = null;
  try {
    salvo = JSON.parse(sessionStorage.getItem(CHAVE) || "null");
    sessionStorage.removeItem(CHAVE);
  } catch {}

  /* Chegada: a tela que nasceu fechada (classe posta no <head>) se abre */
  if (raiz.classList.contains("transicao-entrando")) {
    const cx = (salvo?.x ?? 0.5) * innerWidth, cy = (salvo?.y ?? 0.5) * innerHeight;
    const t = montar(raiz.dataset.transicaoRotulo || "", cx, cy);
    t.el.classList.add("coberta");
    raiz.classList.remove("transicao-entrando");
    delete raiz.dataset.transicaoRotulo;
    if (reduzido) t.el.remove();
    else {
      requestAnimationFrame(() => {
        const anims = [];
        t.letras.forEach((l, i) => anims.push(l.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(-115%)" }],
          { duration: 420, delay: i * 18, easing: FECHAR, fill: "forwards" }
        )));
        const atraso = 160 + t.letras.length * 18;
        // a chapa (que esconde as frestas entre os triângulos) só sai quando o fundo começa a abrir
        const chapa = t.el.querySelector(".chapa");
        anims.push(chapa.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: atraso, fill: "both" }));
        // o fundo abre primeiro, revelando as cores, que abrem logo depois
        t.fundos.forEach((n, i) => anims.push(n.animate(
          [{ transform: "none" }, { transform: fora(LADOS[i], cx, cy) }],
          { duration: 760, delay: atraso + i * 45, easing: ABRIR, fill: "forwards" }
        )));
        t.cores.forEach((n, i) => anims.push(n.animate(
          [{ transform: "none" }, { transform: fora(LADOS[i], cx, cy) }],
          { duration: 760, delay: atraso + 110 + i * 45, easing: ABRIR, fill: "forwards" }
        )));
        Promise.all(anims.map((a) => a.finished)).finally(() => t.el.remove());
      });
    }
  }

  if (reduzido) return;

  /* Saída: intercepta os links internos */
  let saindo = false;
  document.addEventListener("click", (e) => {
    const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
    const url = ehNavegacaoInterna(e, a);
    if (!url || saindo) return;
    e.preventDefault();
    saindo = true;
    lenis?.stop();

    // o vértice do X fica onde a pessoa clicou (teclado: centro do link)
    let cx = e.clientX, cy = e.clientY;
    if (!e.detail || (cx === 0 && cy === 0)) {
      const r = a.getBoundingClientRect();
      cx = r.left + r.width / 2;
      cy = r.top + r.height / 2;
    }
    cx = Math.min(Math.max(cx, 1), innerWidth - 1);
    cy = Math.min(Math.max(cy, 1), innerHeight - 1);

    const rotulo = nomeDoLink(a, url);
    try {
      sessionStorage.setItem(CHAVE, JSON.stringify({ rotulo, x: cx / innerWidth, y: cy / innerHeight, t: Date.now() }));
    } catch {}

    const t = montar(rotulo, cx, cy);
    t.el.classList.add("ativa");
    const anims = [];
    // as cores entram primeiro, cada uma pelo seu lado, e o fundo vem logo atrás
    t.cores.forEach((n, i) => anims.push(n.animate(
      [{ transform: fora(LADOS[i], cx, cy) }, { transform: "none" }],
      { duration: 620, delay: i * 55, easing: FECHAR, fill: "both" }
    )));
    t.fundos.forEach((n, i) => anims.push(n.animate(
      [{ transform: fora(LADOS[i], cx, cy) }, { transform: "none" }],
      { duration: 620, delay: 150 + i * 55, easing: FECHAR, fill: "both" }
    )));
    Promise.all(anims.map((x) => x.finished)).then(() => {
      t.el.classList.add("coberta");
      const letras = t.letras.map((l, i) => l.animate(
        [{ transform: "translateY(115%)" }, { transform: "translateY(0)" }],
        { duration: 460, delay: i * 22, easing: ABRIR, fill: "both" }
      ));
      // navega enquanto o nome sobe: a página nova começa a carregar sem esperar o fim
      setTimeout(() => location.assign(url.href), 200);
      return letras;
    });
    t.letras.forEach((l) => { l.style.transform = "translateY(115%)"; });
  });

  /* Voltar pelo histórico com a página guardada (bfcache): ela volta com a tela fechada, então limpa */
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    document.querySelectorAll(".transicao[data-c-transicao]").forEach((n) => n.remove());
    saindo = false;
    lenis?.start();
  });

  /* Pré-carrega a página quando o cursor para num link interno, para a abertura vir logo */
  const prontas = new Set();
  document.addEventListener("pointerover", (e) => {
    const a = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname || prontas.has(url.pathname)) return;
    if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) && !url.pathname.endsWith(".html")) return;
    prontas.add(url.pathname);
    const link = document.createElement("link");
    link.rel = "prefetch";
    link.href = url.pathname;
    document.head.append(link);
  }, { passive: true });
}
