/* Percurso ("Como trabalhamos", página Sobre): as etapas abrem uma de cada vez.
   Um sinal corre pela linha entre o nó da etapa aberta e o próximo; quando chega, a etapa seguinte abre.
   A sequência começa quando a seção aparece na tela, para com o mouse ou o foco em cima e termina na
   Otimização, com o anel do resultado aceso. Clicar numa etapa (ou usar as setas) assume o controle.
   Sem JS, todas as etapas ficam abertas (o CSS só fecha os painéis quando a lista ganha .pronto). */

const DURACAO = 6500; // ms que o sinal leva de um nó ao próximo

export function iniciarPercurso(reduzido) {
  document.querySelectorAll("[data-percurso]").forEach((lista) => montar(lista, reduzido));
}

function montar(lista, reduzido) {
  const etapas = [...lista.querySelectorAll(".etapa")];
  if (!etapas.length) return;
  const abas = etapas.map((e) => e.querySelector(".etapa-aba"));
  const nos = etapas.map((e) => e.querySelector(".no"));
  const ultima = etapas.length - 1;
  const palco = lista.parentElement;
  const controle = palco.querySelector("[data-percurso-controle]");
  const desktop = window.matchMedia("(min-width: 901px)");

  const trilho = document.createElement("div");
  trilho.className = "percurso-trilho";
  trilho.setAttribute("aria-hidden", "true");
  trilho.setAttribute("data-c-percurso", "");
  trilho.innerHTML = "<i></i><b></b><s></s>";
  lista.after(trilho);
  const [preenchido, sinal, anelFim] = trilho.children;

  let atual = 0;
  let p = 0; // progresso do sinal entre o nó atual e o próximo (0 a 1)
  let automatico = !reduzido;
  let pausaBotao = false;
  let emCima = false;
  let visivel = false;
  let mostrado = null; // posição do sinal na tela, que persegue a posição certa
  let ultimoT = 0;
  let quadro = 0;
  let cores = [];
  const lerCores = () => { cores = etapas.map((e) => getComputedStyle(e).getPropertyValue("--cor-luz").trim() || "currentColor"); };
  lerCores();
  window.addEventListener("nexus:tema", () => { lerCores(); pedirQuadro(); });

  const tocando = () => automatico && visivel && !emCima && !pausaBotao;

  function abrir(i) {
    atual = i;
    etapas.forEach((e, k) => {
      e.classList.toggle("ativo", k === i);
      e.classList.toggle("feito", k < i);
      abas[k].setAttribute("aria-expanded", String(k === i));
    });
    lista.classList.toggle("no-fim", i === ultima);
  }

  function atualizarControle() {
    if (!controle) return;
    controle.hidden = reduzido;
    controle.textContent = automatico ? (pausaBotao ? "Continuar" : "Pausar") : "Ver o percurso de novo";
  }

  // Posições ao longo da linha (x no computador, y no celular), relativas ao palco
  function medir() {
    const vertical = !desktop.matches;
    const base = palco.getBoundingClientRect();
    const centro = (el) => {
      const r = el.getBoundingClientRect();
      return vertical ? { a: r.top + r.height / 2 - base.top, c: r.left + r.width / 2 - base.left } : { a: r.left + r.width / 2 - base.left, c: r.top + r.height / 2 - base.top };
    };
    const pontos = nos.map(centro);
    const rUlt = etapas[ultima].getBoundingClientRect();
    const recuo = vertical ? pontos[ultima].a - (rUlt.top - base.top) : pontos[ultima].a - (rUlt.left - base.left);
    const fim = (vertical ? rUlt.bottom - base.top : rUlt.right - base.left) - recuo;
    return { vertical, pontos, fim, cruz: pontos[0].c };
  }

  function desenhar(m) {
    const inicio = m.pontos[0].a;
    const de = m.pontos[atual].a;
    const ate = atual < ultima ? m.pontos[atual + 1].a : m.fim;
    const alvo = de + (ate - de) * p;
    mostrado = mostrado === null || reduzido ? alvo : mostrado + (alvo - mostrado) * 0.16;
    if (Math.abs(alvo - mostrado) < 0.3) mostrado = alvo;
    const total = Math.max(0, m.fim - inicio);
    const feito = Math.max(0, mostrado - inicio);
    // Degradê com uma parada em cada nó, na cor da etapa: o sinal pinta a linha com a cor de onde passou
    const paradas = m.pontos.map((pt, k) => `${cores[k]} ${(pt.a - inicio).toFixed(1)}px`).join(", ");
    const s = trilho.style;
    const ps = preenchido.style;
    if (m.vertical) {
      Object.assign(s, { left: `${m.cruz - 1}px`, top: `${inicio}px`, width: "2px", height: `${total}px` });
      Object.assign(ps, { width: "2px", height: `${feito}px`, backgroundImage: `linear-gradient(180deg, ${paradas})`, backgroundSize: `100% ${total}px` });
      sinal.style.left = "1px"; sinal.style.top = `${feito}px`;
      anelFim.style.left = "1px"; anelFim.style.top = `${total}px`;
    } else {
      Object.assign(s, { left: `${inicio}px`, top: `${m.cruz - 1}px`, width: `${total}px`, height: "2px" });
      Object.assign(ps, { width: `${feito}px`, height: "2px", backgroundImage: `linear-gradient(90deg, ${paradas})`, backgroundSize: `${total}px 100%` });
      sinal.style.left = `${feito}px`; sinal.style.top = "1px";
      anelFim.style.left = `${total}px`; anelFim.style.top = "1px";
    }
  }

  function passo(t) {
    quadro = 0;
    const dt = ultimoT ? Math.min(t - ultimoT, 50) : 0;
    ultimoT = t;
    if (tocando()) {
      p += dt / DURACAO;
      if (p >= 1) {
        if (atual < ultima) {
          p = 0;
          abrir(atual + 1);
        } else {
          p = 1;
          automatico = false;
          atualizarControle();
        }
      }
    }
    lista.classList.toggle("rodando", tocando());
    lista.classList.toggle("completo", atual === ultima && p >= 1);
    desenhar(medir());
    if (visivel) pedirQuadro();
  }

  function pedirQuadro() {
    if (!quadro) quadro = requestAnimationFrame(passo);
  }

  function escolher(i) {
    automatico = false;
    pausaBotao = false;
    p = i === ultima ? 1 : 0;
    abrir(i);
    atualizarControle();
    pedirQuadro();
  }

  abas.forEach((aba, i) => {
    aba.addEventListener("click", () => {
      if (i !== atual || automatico) escolher(i);
    });
    aba.addEventListener("keydown", (e) => {
      const mapa = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: ultima };
      if (!(e.key in mapa)) return;
      e.preventDefault();
      const j = Math.max(0, Math.min(ultima, mapa[e.key]));
      escolher(j);
      abas[j].focus();
    });
  });

  controle?.addEventListener("click", () => {
    if (automatico) {
      pausaBotao = !pausaBotao;
    } else {
      automatico = true;
      pausaBotao = false;
      p = 0;
      abrir(0);
    }
    atualizarControle();
    pedirQuadro();
  });

  // Mouse ou foco em cima: o sinal espera
  lista.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") emCima = true; });
  lista.addEventListener("pointerleave", () => { emCima = false; });
  lista.addEventListener("focusin", () => { emCima = true; });
  lista.addEventListener("focusout", (e) => { if (!lista.contains(e.relatedTarget)) emCima = false; });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      ultimoT = 0;
      if (visivel) pedirQuadro();
    }, { threshold: 0.45 }).observe(lista);
  } else {
    visivel = true;
  }
  window.addEventListener("resize", () => { mostrado = null; pedirQuadro(); });

  abrir(0);
  lista.classList.add("pronto");
  atualizarControle();
  pedirQuadro();
}
