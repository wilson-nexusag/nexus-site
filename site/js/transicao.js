// Troca de página "Maré": uma cortina da cor do fundo sobe com a borda em curva suave (com um fio nas cores do símbolo),
// que se achata ao cobrir a tela, e o conteúdo desliza um pouco para cima. Com a tela coberta, quatro luzes fracas do
// símbolo acendem e o nome da página de destino sobe no meio; na página nova as luzes apagam, a cortina continua
// subindo e o conteúdo novo sobe até o lugar.
// Estilos em site/css/transicao.css. Sem JS, ou com movimento reduzido, os links navegam normalmente.
const CHAVE = "nexus-transicao";
const MOVER = "cubic-bezier(0.76, 0, 0.24, 1)";
const SUBIR = "cubic-bezier(0.65, 0, 0.15, 1)";
const SAIDA = 360, CHEGADA = 400; // troca inteira (saída + chegada) em cerca de 1 s
const LETRA = 200, PASSO = 8; // subida de cada letra do nome e o intervalo entre uma e a próxima

// Medidas da cortina para a tela atual: altura das curvas e as três posições
const medir = () => {
  const H = innerHeight;
  const curva = Math.round(Math.min(220, H * 0.22));
  return {
    H, curva,
    abaixo: H + 2,                   // ainda escondida embaixo
    cobrindo: -curva,                // o miolo cobre a tela inteira
    acima: -(H + 2 * curva) - 2      // já saiu por cima
  };
};
const em = (y) => `translate3d(0, ${y}px, 0)`;

const criar = (classe, pai, tag = "div") => {
  const n = document.createElement(tag);
  n.className = classe;
  n.setAttribute("data-c-transicao", "");
  pai.append(n);
  return n;
};

const montar = (rotulo, m) => {
  const el = document.createElement("div");
  el.className = "transicao";
  el.setAttribute("aria-hidden", "true");
  el.setAttribute("data-c-transicao", "");
  el.style.setProperty("--curva", `${m.curva}px`);
  const cortina = criar("cortina", el);
  const frente = criar("curva frente", cortina);
  criar("miolo", cortina).style.height = `${m.H}px`;
  const atras = criar("curva atras", cortina);
  const brilho = criar("brilho", el);
  const texto = criar("rotulo", el, "p");
  const letras = [...rotulo].map((c) => {
    const s = criar("letra", texto, "span");
    s.textContent = c;
    return s;
  });
  document.body.append(el);
  return { el, cortina, frente, atras, brilho, letras };
};

// Nome que aparece: data-transicao do link, o item do menu com o mesmo endereço,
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

// Pré-carrega uma página interna (cursor parado no link, dedo encostando nele ou o clique), para a chegada vir logo
const prontas = new Set();
const preparar = (a) => {
  if (!a) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.pathname === location.pathname || prontas.has(url.pathname)) return;
  if (/\.[a-z0-9]{2,5}$/i.test(url.pathname) && !url.pathname.endsWith(".html")) return;
  prontas.add(url.pathname);
  const link = document.createElement("link");
  link.rel = "prefetch";
  link.href = url.pathname;
  document.head.append(link);
};
const linkDe = (e) => (e.target instanceof Element ? e.target.closest("a[href]") : null);

// Devolve uma promessa que termina quando a cortina da chegada saiu da tela (ou null se não houve chegada):
// o motion.js só liga o que pesa na GPU depois dela.
export function iniciarTransicao(lenis, reduzido) {
  const raiz = document.documentElement;
  try { sessionStorage.removeItem(CHAVE); } catch {}
  let chegada = null;

  /* Chegada: a tela nasceu coberta (classe posta no <head>); o nome sai, a cortina sobe e o conteúdo vem junto.
     As animações são criadas aqui mesmo, antes do resto do JS da página, e rodam no compositor: o trabalho pesado
     que vem depois não segura a cortina. Só não monta se a garantia do CSS já começou a tirar a tela (JS muito
     atrasado): aí a tela termina de sumir sozinha. (Não dá para usar o relógio: no celular o JS chega mais tarde,
     e cortar a tela de uma vez é justamente a piscada que se quer evitar.) */
  if (raiz.classList.contains("transicao-entrando")) {
    const rotulo = raiz.dataset.transicaoRotulo || "";
    const soltando = parseFloat(getComputedStyle(raiz, "::before").opacity) < 0.99;
    const t = reduzido || soltando ? null : montar(rotulo, medir());
    if (soltando) {
      // espera a garantia do CSS terminar de esmaecer antes de tirar a classe
      setTimeout(() => { raiz.classList.remove("transicao-entrando"); delete raiz.dataset.transicaoRotulo; }, 450);
    } else {
      raiz.classList.remove("transicao-entrando");
      delete raiz.dataset.transicaoRotulo;
    }
    if (t) chegada = chegar(t);
  }

  if (reduzido) return chegada;

  /* Saída: intercepta os links internos */
  let saindo = false;
  document.addEventListener("click", (e) => {
    const a = linkDe(e);
    const url = ehNavegacaoInterna(e, a);
    if (!url || saindo) return;
    e.preventDefault();
    saindo = true;
    preparar(a);
    // Para a inércia da rolagem. (lenis.stop() não: ele esconde a barra de rolagem e a página inteira se recalcula
    // e pula para o lado bem no primeiro quadro da cortina.)
    lenis?.scrollTo(lenis.animatedScroll, { immediate: true, force: true });

    const rotulo = nomeDoLink(a, url);
    const m = medir();
    const t = montar(rotulo, m);
    t.el.classList.add("ativa");
    // enquanto cobre a página, a rolagem não passa para ela
    const segurar = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
    t.el.addEventListener("wheel", segurar, { passive: false });
    t.el.addEventListener("touchmove", segurar, { passive: false });
    t.letras.forEach((l) => { l.style.transform = "translateY(115%)"; });
    // o conteúdo desliza para cima e esmaece enquanto a cortina sobe por cima dele
    document.querySelector("main")?.animate(
      [{ transform: "none", opacity: 1 }, { transform: "translateY(-7vh)", opacity: 0.35 }],
      { duration: SAIDA, easing: MOVER, fill: "forwards" }
    );
    // a curva da frente se abre no meio do caminho e se achata ao cobrir a tela
    t.frente.animate(
      // (esmaece no fim: achatada demais, o fio de cor serrilharia)
      [{ transform: "scaleY(0.3)", opacity: 1 }, { transform: "scaleY(1)", opacity: 1, offset: 0.45 }, { opacity: 1, offset: 0.75 }, { transform: "scaleY(0)", opacity: 0 }],
      { duration: SAIDA, easing: "ease-in-out", fill: "both" }
    );
    t.cortina.animate(
      [{ transform: em(m.abaixo) }, { transform: em(m.cobrindo) }],
      { duration: SAIDA, easing: MOVER, fill: "both" }
    );
    // Quando a cortina já cobre o meio da tela, as quatro luzes do símbolo acendem e o nome sobe.
    // Só navega quando o nome terminou de subir: a página nova nasce com ele parado no mesmo lugar,
    // então a troca não aparece (se navegasse antes, o nome pularia para o fim do movimento).
    const ESPERA = SAIDA - 130;
    t.brilho.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: ESPERA, easing: "ease-out", fill: "both" });
    const subidas = t.letras.map((l, i) => l.animate(
      [{ transform: "translateY(115%)" }, { transform: "translateY(0)" }],
      { duration: LETRA, delay: ESPERA + i * PASSO, easing: SUBIR, fill: "both" }
    ));
    let foi = false;
    const ir = () => {
      if (foi) return;
      foi = true;
      try { sessionStorage.setItem(CHAVE, JSON.stringify({ rotulo, t: Date.now() })); } catch {}
      location.assign(url.href);
    };
    Promise.all(subidas.map((x) => x.finished)).then(ir, ir);
    setTimeout(ir, ESPERA + LETRA + t.letras.length * PASSO + 250); // garantia, se os quadros travarem
  });

  /* Voltar pelo histórico com a página guardada (bfcache): ela volta coberta, então limpa */
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    document.querySelectorAll(".transicao[data-c-transicao]").forEach((n) => n.remove());
    document.querySelector("main")?.getAnimations().forEach((x) => x.cancel());
    saindo = false;
  });

  document.addEventListener("pointerover", (e) => preparar(linkDe(e)), { passive: true });
  document.addEventListener("pointerdown", (e) => preparar(linkDe(e)), { passive: true });
  return chegada;
}

// Anima a chegada a partir da tela coberta e devolve a promessa do fim
function chegar(t) {
  const m = medir();
  t.cortina.style.transform = em(m.cobrindo);
  t.atras.style.transform = "scaleY(0)";
  t.brilho.style.opacity = "1";
  const anims = t.letras.map((l, i) => l.animate(
    [{ transform: "translateY(0)" }, { transform: "translateY(-115%)" }],
    { duration: LETRA, delay: 30 + i * PASSO, easing: MOVER, fill: "both" }
  ));
  const atraso = 50 + t.letras.length * PASSO;
  // as luzes do símbolo apagam junto com o nome, antes de a cortina subir
  anims.push(t.brilho.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180 + t.letras.length * PASSO, delay: 30, easing: "ease-out", fill: "both" }));
  anims.push(t.cortina.animate(
    [{ transform: em(m.cobrindo) }, { transform: em(m.acima) }],
    { duration: CHEGADA, delay: atraso, easing: MOVER, fill: "both" }
  ));
  // a curva de trás aparece com a velocidade e relaxa no fim
  anims.push(t.atras.animate(
    [{ transform: "scaleY(0)" }, { transform: "scaleY(1)", offset: 0.5 }, { transform: "scaleY(0.5)" }],
    { duration: CHEGADA, delay: atraso, easing: "ease-in-out", fill: "both" }
  ));
  // o conteúdo novo sobe até o lugar, um pouco atrás da cortina (sem fill: depois volta ao normal)
  document.querySelector("main")?.animate(
    [{ transform: "translateY(14vh)" }, { transform: "none" }],
    { duration: CHEGADA + 80, delay: atraso, easing: SUBIR, fill: "backwards" }
  );
  // garantia: se a página travar quadros e a animação não terminar, a cortina sai mesmo assim
  const limite = new Promise((ok) => setTimeout(ok, atraso + CHEGADA + 1000));
  return Promise.race([Promise.all(anims.map((a) => a.finished)), limite]).catch(() => {}).finally(() => t.el.remove());
}
