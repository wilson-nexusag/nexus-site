// Números da Sobre. Ao entrar na tela, cada dado ganha .ativo (barras sobem, anel enche, curva se desenha, por CSS)
// e os números [data-contar] contam do zero até o valor. Depois da entrada os gráficos não param:
// as barras ondulam mantendo a alta e a curva de alcance desliza para a esquerda, como um gráfico ao vivo.
// O laço só roda com a seção na tela. Com movimento reduzido, tudo fica pronto e parado.

const ENTRADA = 2600; // ms até a animação de entrada terminar e o movimento contínuo assumir
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

// Altura (0 a 1) da barra i de n no instante t: sobe da esquerda para a direita e ondula
function alturaBarra(i, n, t) {
  if (i === n - 1) return 0.94 + 0.05 * Math.sin(t * 2.1);
  const u = i / (n - 1);
  return limitar(0.16 + 0.68 * Math.pow(u, 1.15) + 0.08 * Math.sin(t * 1.6 + i * 0.8) + 0.04 * Math.sin(t * 0.7 - i * 0.35), 0.08, 0.9);
}

// Altura (em unidades do viewBox 600 x 220) da curva no ponto u (0 a 1) no instante t
function alturaCurva(u, t) {
  const tendencia = 206 - 190 * Math.pow(u, 1.8);
  const ondas = (9 * Math.sin(u * 11 + t * 1.3) + 5 * Math.sin(u * 23 + t * 2.1)) * (0.35 + 0.65 * u);
  return limitar(tendencia + ondas, 8, 214);
}

export function iniciarNumeros(reduzido) {
  const blocos = document.querySelectorAll("[data-grafico]");
  if (!blocos.length) return;

  const formatar = (n, casas) => n.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas
  });
  const contar = (el) => {
    const alvo = Number(el.dataset.contar);
    const casas = Number(el.dataset.casas || 0);
    const duracao = 2e3;
    const inicio = performance.now() + 250;
    el.textContent = formatar(0, casas);
    const passo = (t) => {
      const p = Math.min(1, Math.max(0, (t - inicio) / duracao));
      const suave = 1 - Math.pow(1 - p, 4);
      el.textContent = formatar(alvo * suave, casas);
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  };

  /* Gráficos vivos */
  const barras = [...document.querySelectorAll("[data-barras]")].map((el) => ({ el, spans: [...el.children], vivo: false }));
  const curvas = [...document.querySelectorAll("[data-curva]")].map((svg) => ({
    area: svg.querySelector(".curva-area"),
    traco: svg.querySelector(".curva-traco"),
    ponto: svg.parentElement.querySelector(".curva-ponto"),
    vivo: false
  }));
  const desenharBarras = (b, t) => b.spans.forEach((s, i) => s.style.setProperty("--h", alturaBarra(i, b.spans.length, t).toFixed(3)));
  const desenharCurva = (c, t) => {
    let linha = "";
    for (let k = 0; k <= 60; k++) {
      const u = k / 60;
      linha += `${k ? "L" : "M"}${(u * 600).toFixed(1)},${alturaCurva(u, t).toFixed(1)} `;
    }
    c.traco?.setAttribute("d", linha);
    c.area?.setAttribute("d", `${linha}L600,220 L0,220 Z`);
    c.ponto?.style.setProperty("--y", `${(alturaCurva(1, t) / 220 * 100).toFixed(2)}%`);
  };
  // Primeiro quadro (t = 0): a entrada já monta o formato de onde o movimento continua
  barras.forEach((b) => desenharBarras(b, 0));
  curvas.forEach((c) => desenharCurva(c, 0));

  let tempo = 0; // segundos de animação com a seção na tela (o laço lá embaixo avança)
  const ativar = (bloco) => {
    bloco.classList.add("ativo");
    if (reduzido) return;
    bloco.querySelectorAll("[data-contar]").forEach(contar);
    setTimeout(() => {
      for (const b of barras) if (bloco.contains(b.el)) { b.vivo = true; b.t0 = tempo; b.el.classList.add("vivo"); }
      for (const c of curvas) if (c.traco && bloco.contains(c.traco)) { c.vivo = true; c.t0 = tempo; c.traco.closest("svg").classList.add("vivo"); }
    }, ENTRADA);
  };

  if (reduzido || !("IntersectionObserver" in window)) {
    blocos.forEach(ativar);
    return;
  }
  const io = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (e.isIntersecting) {
        ativar(e.target);
        io.unobserve(e.target);
      }
    }
  }, { threshold: .35 });
  blocos.forEach((b) => io.observe(b));

  // Um laço só para todos os gráficos, pausado com a seção fora da tela
  const secao = blocos[0].closest("section") || blocos[0];
  let quadro = 0, antes = 0;
  const passo = (agora) => {
    tempo += Math.min(0.05, (agora - antes) / 1000);
    antes = agora;
    for (const b of barras) if (b.vivo) desenharBarras(b, tempo - b.t0);
    for (const c of curvas) if (c.vivo) desenharCurva(c, tempo - c.t0);
    quadro = requestAnimationFrame(passo);
  };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(quadro);
    if (e.isIntersecting) {
      antes = performance.now();
      quadro = requestAnimationFrame(passo);
    }
  }).observe(secao);
}
