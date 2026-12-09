/* Página 404: o ponto laranja do símbolo se soltou e flutua longe da vaga, preso aos nós por fios frouxos.
   Dá para arrastar o ponto de volta; solto perto da vaga, ele se encaixa, os fios esticam e uma onda sai
   dos anéis. Pelo teclado, Enter ou Espaço no ponto faz o mesmo. Sem JS, o símbolo fica parado e solto. */

const VAGA = { x: 62, y: 0 };            // lugar do ponto laranja no símbolo oficial
const SOLTO = { x: 112, y: 56 };         // onde ele flutua enquanto está solto
const NOS = [[43.8, -43.8], [43.8, 43.8]]; // nós a que ele se liga
const ENCAIXE = 26;                      // distância (em unidades do desenho) para encaixar ao soltar
const LIMITE = { x: 130, y: 118 };       // até onde dá para arrastar

export function iniciarReligar(reduzido) {
  document.querySelectorAll("[data-religar]").forEach((fig) => montar(fig, reduzido));
}

function montar(fig, reduzido) {
  const svg = fig.querySelector("svg");
  const ponto = fig.querySelector(".ponto-solto");
  const fios = fig.querySelector(".fios");
  const onda = fig.querySelector(".onda");
  const dica = fig.querySelector(".dica");
  if (!svg || !ponto || !fios) return;

  let pos = { ...SOLTO };   // posição de repouso atual (sem a deriva)
  let atual = { ...SOLTO }; // posição desenhada
  let pego = null;          // deslocamento entre o ponteiro e o centro do ponto durante o arraste
  let ligado = false;
  let voo = null;           // animação até a vaga

  ponto.setAttribute("tabindex", "0");
  ponto.setAttribute("role", "button");
  ponto.setAttribute("aria-label", "Religar o ponto laranja ao símbolo");
  fig.classList.add("ativo");

  const desenhar = (p) => {
    atual = p;
    ponto.setAttribute("transform", `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`);
    fios.setAttribute("d", NOS.map(([x, y]) => `M${x} ${y}L${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(""));
  };

  const paraDesenho = (e) => {
    const m = svg.getScreenCTM();
    if (!m) return atual;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };

  const encaixar = () => {
    if (ligado) return;
    const de = { ...atual };
    const fim = () => {
      voo = null;
      ligado = true;
      pos = { ...VAGA };
      desenhar(VAGA);
      fig.classList.add("ligado");
      ponto.removeAttribute("tabindex");
      ponto.setAttribute("aria-disabled", "true");
      if (dica) dica.textContent = "Conexão refeita. Agora escolha um caminho ao lado.";
      if (onda && !reduzido) {
        onda.classList.remove("vai");
        void onda.getBoundingClientRect();
        onda.classList.add("vai");
      }
    };
    if (reduzido) return fim();
    const inicio = performance.now(), dur = 650;
    voo = (t) => {
      const k = Math.min(1, (t - inicio) / dur);
      // sai devagar e passa um pouco do ponto antes de assentar
      const c = 1.7, e = 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2);
      desenhar({ x: de.x + (VAGA.x - de.x) * e, y: de.y + (VAGA.y - de.y) * e });
      if (k >= 1) fim();
    };
  };

  ponto.addEventListener("pointerdown", (e) => {
    if (ligado || voo) return;
    e.preventDefault();
    const p = paraDesenho(e);
    pego = { x: atual.x - p.x, y: atual.y - p.y };
    ponto.setPointerCapture(e.pointerId);
    ponto.classList.add("pego");
    fig.classList.add("arrastando");
  });
  ponto.addEventListener("pointermove", (e) => {
    if (!pego) return;
    const p = paraDesenho(e);
    pos = {
      x: Math.max(-LIMITE.x, Math.min(LIMITE.x, p.x + pego.x)),
      y: Math.max(-LIMITE.y, Math.min(LIMITE.y, p.y + pego.y)),
    };
    desenhar(pos);
  });
  const largar = () => {
    if (!pego) return;
    pego = null;
    ponto.classList.remove("pego");
    fig.classList.remove("arrastando");
    if (Math.hypot(atual.x - VAGA.x, atual.y - VAGA.y) <= ENCAIXE) encaixar();
  };
  ponto.addEventListener("pointerup", largar);
  ponto.addEventListener("pointercancel", largar);
  ponto.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      encaixar();
    }
  });

  // Laço: deriva lenta enquanto solto, voo até a vaga quando encaixa. Só roda com o símbolo na tela.
  let visivel = true, quadro = 0;
  const passo = (t) => {
    quadro = 0;
    if (voo) voo(t);
    else if (!ligado && !pego && !reduzido) {
      desenhar({ x: pos.x + Math.sin(t * 0.00071) * 7, y: pos.y + Math.cos(t * 0.00093) * 6 });
    }
    if (visivel && (voo || (!ligado && !reduzido))) quadro = requestAnimationFrame(passo);
  };
  const seguir = () => { if (!quadro) quadro = requestAnimationFrame(passo); };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      if (visivel) seguir();
    }).observe(fig);
  }
  desenhar(pos);
  seguir();
  // o voo precisa do laço mesmo com movimento reduzido ou fora da deriva
  ponto.addEventListener("pointerup", seguir);
  ponto.addEventListener("keydown", seguir);
}
