// linha-do-tempo: comportamento desta parte do site.
// Processo como linha do tempo que serpenteia de um lado ao outro. A curva é desenhada em SVG
// ligando os nós das etapas (que alternam de lado), se preenche com a rolagem e acende cada
// etapa quando o brilho passa por ela. Sem JS ou com movimento reduzido, tudo aparece aceso.
const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Chamado pelo motion.js
export function iniciarLinhaDoTempo() {
document.querySelectorAll("[data-linha-tempo]").forEach((linha) => {
  const svg = linha.querySelector(".trilho");
  const caminhos = [...svg.querySelectorAll("path")];
  const [, brilho, cheio] = caminhos;
  const grad = svg.querySelector("linearGradient");
  const cometa = linha.querySelector(".cometa");
  const etapas = [...linha.querySelectorAll("[data-etapa]")];
  const nos = etapas.map((e) => e.querySelector(".no"));
  let total = 0;
  let amostras = [];
  let centrosY = [];
  let pedido = false;
  /* Monta a curva ligando os centros dos nós, com curvas suaves entre os lados */
  const desenhar = () => {
    const base = linha.getBoundingClientRect();
    const pts = nos.map((n) => {
      const r = n.getBoundingClientRect();
      return {
        x: r.left - base.left + r.width / 2,
        y: r.top - base.top + r.height / 2
      };
    });
    centrosY = pts.map((p) => p.y);
    const w = base.width, h = base.height;
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    grad.setAttribute("y2", String(h));
    const primeiro = pts[0], ultimo = pts[pts.length - 1];
    /* A curva não passa por cima dos textos: desce reta pela coluna dos nós (ao lado do texto)
       e cruza de um lado ao outro só onde não há texto no caminho. */
    const caixas = etapas.map((e) => {
      const r = e.getBoundingClientRect();
      return { topo: r.top - base.top, fim: r.bottom - base.top };
    });
    const folga = 10;
    let d = `M ${primeiro.x} 0 L ${primeiro.x} ${primeiro.y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i];
      // O texto fica à direita de cada nó. Indo para a direita, a curva espera o texto de cima quase acabar (no início ela mal sai da coluna)
      // e pode chegar ao nó de baixo pela esquerda dele; indo para a esquerda, sai do nó na hora e
      // só precisa chegar antes do texto de baixo começar. Assim a curva usa quase toda a altura e fica suave.
      const praDireita = b.x > a.x;
      const y1 = praDireita ? Math.max(a.y, caixas[i - 1].fim - 3 * folga) : a.y;
      const y2 = Math.max(y1 + 1, praDireita ? b.y : Math.min(b.y, caixas[i].topo - folga));
      const meio = (y2 - y1) / 2;
      d += ` L ${a.x} ${y1} C ${a.x} ${y1 + meio} ${b.x} ${y2 - meio} ${b.x} ${y2} L ${b.x} ${b.y}`;
    }
    d += ` L ${ultimo.x} ${h}`;
    caminhos.forEach((c) => c.setAttribute("d", d));
    total = cheio.getTotalLength();
    [cheio, brilho].forEach((c) => {
      c.style.strokeDasharray = `${total}`;
    });
    amostras = [];
    for (let k = 0; k <= 240; k++) {
      const l = total * k / 240;
      amostras.push({
        l,
        y: cheio.getPointAtLength(l).y
      });
    }
  };
  /* Comprimento da curva em que ela chega à altura y (a curva sempre desce) */
  const comprimentoNaAltura = (y) => {
    if (y <= 0) return 0;
    for (let k = 1; k < amostras.length; k++) {
      const a = amostras[k - 1], b = amostras[k];
      if (b.y >= y) return a.l + (y - a.y) / Math.max(b.y - a.y, .001) * (b.l - a.l);
    }
    return total;
  };
  const atualizar = () => {
    pedido = false;
    if (reduzido) {
      [cheio, brilho].forEach((c) => {
        c.style.strokeDashoffset = "0";
      });
      return;
    }
    const topo = linha.getBoundingClientRect().top;
    const foco = window.innerHeight * .6 - topo;
    const l = comprimentoNaAltura(foco);
    [cheio, brilho].forEach((c) => {
      c.style.strokeDashoffset = `${total - l}`;
    });
    const p = cheio.getPointAtLength(l);
    cometa.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
    cometa.style.opacity = l > 2 && l < total - 2 ? "1" : "0";
    etapas.forEach((e, i) => e.classList.toggle("acesa", centrosY[i] <= foco));
  };
  const agendar = () => {
    if (!pedido) {
      pedido = true;
      requestAnimationFrame(atualizar);
    }
  };
  const refazer = () => {
    desenhar();
    agendar();
  };
  linha.classList.add(reduzido ? "completa" : "animada");
  refazer();
  new ResizeObserver(refazer).observe(linha);
  document.fonts?.ready.then(refazer);
  if (!reduzido) window.addEventListener("scroll", agendar, { passive: true });
});
}
