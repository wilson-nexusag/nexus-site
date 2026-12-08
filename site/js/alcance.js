// Fundo "Alcance" das seções de conteúdo: ondas de alcance saem dos quatro pontos do símbolo, cada uma na cor
// e na posição dele (roxo em cima, laranja à direita, verde embaixo, lilás à esquerda), como uma campanha se
// espalhando. Pontinhos espalhados são o público: acendem na cor da onda que passa por eles, e os alcançados
// que estão perto se ligam por uma linha fina (a "conexão" da Nexus). Perto do cursor o público também acende.
// Um canvas 2D por seção, desenhado só com a seção na tela. Com movimento reduzido, fica um quadro parado.

const FONTES = [
  { x: 0.6, y: -0.04, cor: "--ponto-topo", fase: 0 },
  { x: 1.03, y: 0.55, cor: "--laranja", fase: 0.25 },
  { x: 0.38, y: 1.04, cor: "--ponto-base", fase: 0.5 },
  { x: -0.03, y: 0.42, cor: "--ponto-esq", fase: 0.75 },
];
const PERIODO = 6.5;      // segundos entre duas ondas da mesma fonte
const VIDA = 9;           // segundos que uma onda leva até sumir
const ONDAS = Math.ceil(VIDA / PERIODO);
const LIGACAO = 130;      // distância máxima (px) para ligar dois pontos alcançados
const CURSOR = 140;       // raio (px) em que o cursor acende o público

// Gerador com semente fixa: o público fica no mesmo lugar a cada visita
function sorteio(semente) {
  return () => {
    semente = (semente * 1664525 + 1013904223) >>> 0;
    return semente / 4294967296;
  };
}

function hexParaRgb(cor) {
  const c = cor.trim().replace("#", "");
  const n = parseInt(c.length === 3 ? c.replace(/./g, "$&$&") : c, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function iniciar(canvas, reduzido) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const secao = canvas.closest("section") || canvas.parentElement;
  let largura = 0, altura = 0, dpr = 1, raioMax = 0;
  let publico = [];
  let cores = [], tinta = [244, 240 ,232];
  let mouse = null;
  let quadro = 0, visivel = false;
  const inicio = performance.now();

  const lerCores = () => {
    const estilo = getComputedStyle(canvas);
    cores = FONTES.map((f) => hexParaRgb(estilo.getPropertyValue(f.cor) || "#ffffff"));
    const t = estilo.getPropertyValue("--tinta-rgb").trim().split(/[\s,]+/).map(Number);
    if (t.length === 3 && t.every((v) => !Number.isNaN(v))) tinta = t;
  };

  const montar = () => {
    const r = canvas.getBoundingClientRect();
    largura = r.width;
    altura = r.height;
    if (!largura || !altura) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(largura * dpr);
    canvas.height = Math.round(altura * dpr);
    raioMax = Math.hypot(largura, altura) * 0.95;
    // Um ponto a cada ~7000px², com distância mínima para não embolar
    const rnd = sorteio(7);
    const total = Math.round((largura * altura) / 7000);
    publico = [];
    for (let i = 0, tentativas = 0; i < total && tentativas < total * 8; tentativas++) {
      const x = rnd() * largura, y = rnd() * altura;
      if (publico.some((p) => Math.abs(p.x - x) < 26 && Math.abs(p.y - y) < 26)) continue;
      publico.push({ x, y, brilho: 0, cor: 0, tam: 0.8 + rnd() * 0.9 });
      i++;
    }
    lerCores();
  };

  const desenhar = (agora) => {
    const t = (agora - inicio) / 1000;
    const dt = Math.min(0.05, (agora - (desenhar.antes || agora)) / 1000);
    desenhar.antes = agora;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, largura, altura);

    // Ondas: cada fonte solta uma a cada PERIODO; o raio cresce em ritmo constante
    const frentes = [];
    FONTES.forEach((f, k) => {
      const fx = f.x * largura, fy = f.y * altura;
      const [r, g, b] = cores[k];
      for (let n = 0; n < ONDAS; n++) {
        const idade = ((t / PERIODO + f.fase) % 1 + n) * PERIODO;
        if (idade > VIDA) continue;
        const p = idade / VIDA;
        const raio = p * raioMax;
        const alfa = Math.pow(1 - p, 1.6) * 0.32;
        ctx.strokeStyle = `rgb(${r} ${g} ${b} / ${alfa})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(fx, fy, raio, 0, Math.PI * 2);
        ctx.stroke();
        frentes.push({ fx, fy, raio, k, forca: 1 - p });
      }
    });

    // Público: acende quando a frente de uma onda passa perto e apaga devagar
    for (const p of publico) {
      for (const fr of frentes) {
        const d = Math.abs(Math.hypot(p.x - fr.fx, p.y - fr.fy) - fr.raio);
        if (d < 10 && fr.forca * 1.15 > p.brilho) {
          p.brilho = Math.min(1, fr.forca * 1.15);
          p.cor = fr.k;
        }
      }
      if (mouse) {
        const perto = 1 - Math.hypot(p.x - mouse.x, p.y - mouse.y) / CURSOR;
        if (perto > p.brilho) { p.brilho = perto; p.cor = 1; }
      }
      p.brilho = Math.max(0, p.brilho - dt * 0.55);
    }

    // Ligações entre pontos alcançados próximos
    ctx.lineWidth = 1;
    const acesos = publico.filter((p) => p.brilho > 0.08);
    for (let i = 0; i < acesos.length; i++) {
      const a = acesos[i];
      for (let j = i + 1; j < acesos.length; j++) {
        const b = acesos[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d > LIGACAO) continue;
        const [r, g, bl] = cores[a.cor];
        ctx.strokeStyle = `rgb(${r} ${g} ${bl} / ${Math.min(a.brilho, b.brilho) * (1 - d / LIGACAO) * 0.5})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    // Pontos por cima das ligações
    for (const p of publico) {
      if (p.brilho > 0.02) {
        const [r, g, b] = cores[p.cor];
        ctx.fillStyle = `rgb(${r} ${g} ${b} / ${0.25 + p.brilho * 0.75})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.tam + p.brilho * 1.8, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgb(${tinta[0]} ${tinta[1]} ${tinta[2]} / 0.16)`;
        ctx.fillRect(p.x - p.tam / 2, p.y - p.tam / 2, p.tam, p.tam);
      }
    }
  };

  const passo = (agora) => {
    desenhar(agora);
    if (visivel) quadro = requestAnimationFrame(passo);
  };

  new ResizeObserver(() => {
    montar();
    if (reduzido) desenhar(inicio + PERIODO * 1000 * 0.4);
  }).observe(canvas);
  window.addEventListener("nexus:tema", () => requestAnimationFrame(() => {
    lerCores();
    if (reduzido) desenhar(inicio + PERIODO * 1000 * 0.4);
  }));
  if (reduzido) return;

  secao.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
  }, { passive: true });
  secao.addEventListener("pointerleave", () => { mouse = null; });

  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    cancelAnimationFrame(quadro);
    if (visivel) {
      desenhar.antes = 0;
      quadro = requestAnimationFrame(passo);
    }
  }).observe(canvas);
}

export function iniciarAlcance(reduzido) {
  document.querySelectorAll("canvas[data-alcance]").forEach((c) => iniciar(c, reduzido));
}
