// simbolo-vivo: comportamento desta parte do site.
// Símbolo da Nexus interativo. Os quatro pontos coloridos flutuam como átomos presos por molas
// aos nós do X. O cursor empurra os pontos quando passa perto, dá para arrastar um ponto e soltar
// (ele volta balançando e puxa os nós junto), e um clique no vazio solta uma onda que espalha tudo.
// O X é redesenhado a cada quadro a partir dos nós, então ele estica e inclina com o movimento.
// Cores e traço seguem o tema (tokens --simbolo-traco e --ponto-*). Sem JS, aparece o símbolo parado.
// Posições de repouso, tiradas do logo oficial (viewBox -100 a 100)
// X estático (o mesmo desenho do logo), usado antes do JS assumir
const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Chamado pelo motion.js
export function iniciarSimboloVivo() {
document.querySelectorAll("[data-simbolo-vivo]").forEach((raiz) => {
  const svg = raiz.querySelector("svg");
  const restNos = JSON.parse(raiz.dataset.nos);
  const defPontos = JSON.parse(raiz.dataset.pontos);
  const elX = svg.querySelector(".x");
  const elLig = svg.querySelector(".ligacoes");
  const elFuro = svg.querySelector(".furo");
  const elAneis = svg.querySelector(".aneis");
  const elOnda = svg.querySelector(".onda");
  const elNos = [...svg.querySelectorAll(".nos circle")];
  const elPontos = [...svg.querySelectorAll("[data-ponto]")];
  const nos = restNos.map(([x, y]) => ({
    p: {
      x,
      y
    },
    v: {
      x: 0,
      y: 0
    },
    r: {
      x,
      y
    }
  }));
  const pontos = defPontos.map((d, i) => ({
    p: {
      x: d.pos[0],
      y: d.pos[1]
    },
    v: {
      x: 0,
      y: 0
    },
    r: {
      x: d.pos[0],
      y: d.pos[1]
    },
    nos: d.nos,
    fase: i * 1.7,
    arrastado: false
  }));
  let mouse = null;
  let arrastando = null;
  let anterior = null;
  let giro = 0, vGiro = 0;
  let visivel = false, rodando = false;
  let parado = 0;
  const paraSvg = (e) => {
    const m = svg.getScreenCTM();
    if (!m) return {
      x: 0,
      y: 0
    };
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return {
      x: pt.x,
      y: pt.y
    };
  };
  const girar = (v, a) => ({
    x: v.x * Math.cos(a) - v.y * Math.sin(a),
    y: v.x * Math.sin(a) + v.y * Math.cos(a)
  });
  const f = (n) => n.toFixed(2);
  const desenhar = () => {
    const c = {
      x: nos.reduce((s, n) => s + n.p.x, 0) / 4,
      y: nos.reduce((s, n) => s + n.p.y, 0) / 4
    };
    // X: curvas entre pontas vizinhas, com controles perto do centro (o mesmo desenho do logo)
    let d = `M${f(nos[0].p.x)} ${f(nos[0].p.y)}`;
    for (let i = 0; i < 4; i++) {
      const a = nos[i].p, b = nos[(i + 1) % 4].p;
      d += `C${f(c.x + (a.x - c.x) * .07)} ${f(c.y + (a.y - c.y) * .07)} ${f(c.x + (b.x - c.x) * .07)} ${f(c.y + (b.y - c.y) * .07)} ${f(b.x)} ${f(b.y)}`;
    }
    elX.setAttribute("d", d + "Z");
    elFuro.setAttribute("cx", f(c.x));
    elFuro.setAttribute("cy", f(c.y));
    elNos.forEach((el, i) => {
      el.setAttribute("cx", f(nos[i].p.x));
      el.setAttribute("cy", f(nos[i].p.y));
    });
    elLig.setAttribute("d", pontos.map((p) => p.nos.map((n) => `M${f(nos[n].p.x)} ${f(nos[n].p.y)}L${f(p.p.x)} ${f(p.p.y)}`).join("")).join(""));
    elPontos.forEach((el, i) => el.setAttribute("transform", `translate(${f(pontos[i].p.x)} ${f(pontos[i].p.y)})`));
    const par = mouse ? {
      x: -mouse.x * .04,
      y: -mouse.y * .04
    } : {
      x: 0,
      y: 0
    };
    elAneis.setAttribute("transform", `translate(${f(par.x)} ${f(par.y)})`);
  };
  const passo = (agora) => {
    const t = agora / 1e3;
    const amp = reduzido ? 0 : 1;
    // O conjunto inclina na direção do cursor; sem cursor, balança devagar
    const alvoGiro = mouse ? Math.max(-.3, Math.min(.3, mouse.x * .003)) : Math.sin(t * .5) * .05 * amp;
    vGiro = (vGiro + (alvoGiro - giro) * .04) * .86;
    giro += vGiro;
    let energia = Math.abs(vGiro) * 100;
    for (const p of pontos) {
      if (p === arrastando) continue;
      const base = girar(p.r, giro);
      const alvo = {
        x: base.x + Math.sin(t * .9 + p.fase) * 5 * amp,
        y: base.y + Math.cos(t * 1.1 + p.fase * 1.3) * 5 * amp
      };
      let fx = (alvo.x - p.p.x) * .06, fy = (alvo.y - p.p.y) * .06;
      // O cursor empurra os pontos que estão perto
      if (mouse && !arrastando) {
        const dx = p.p.x - mouse.x, dy = p.p.y - mouse.y;
        const dist = Math.hypot(dx, dy) || .001;
        if (dist < 46) {
          const k = (46 - dist) * .11;
          fx += dx / dist * k;
          fy += dy / dist * k;
        }
      }
      p.v.x = (p.v.x + fx) * .84;
      p.v.y = (p.v.y + fy) * .84;
      p.p.x += p.v.x;
      p.p.y += p.v.y;
      energia += Math.hypot(p.v.x, p.v.y);
    }
    // Os nós seguem o giro e são puxados pelos pontos ligados a eles
    nos.forEach((n, i) => {
      const base = girar(n.r, giro);
      let px = 0, py = 0, q = 0;
      for (const p of pontos) if (p.nos.includes(i)) {
        const r = girar(p.r, giro);
        px += p.p.x - r.x;
        py += p.p.y - r.y;
        q++;
      }
      const alvo = {
        x: base.x + px / q * .32 + Math.sin(t * .7 + i) * 1.5 * amp,
        y: base.y + py / q * .32 + Math.cos(t * .8 + i) * 1.5 * amp
      };
      n.v.x = (n.v.x + (alvo.x - n.p.x) * .08) * .8;
      n.v.y = (n.v.y + (alvo.y - n.p.y) * .08) * .8;
      n.p.x += n.v.x;
      n.p.y += n.v.y;
      energia += Math.hypot(n.v.x, n.v.y);
    });
    desenhar();
    parado = energia < .02 && !arrastando && !mouse ? parado + 1 : 0;
  };
  const laco = (agora) => {
    if (!visivel || reduzido && parado > 30) {
      rodando = false;
      return;
    }
    passo(agora);
    requestAnimationFrame(laco);
  };
  const acordar = () => {
    parado = 0;
    if (visivel && !rodando) {
      rodando = true;
      requestAnimationFrame(laco);
    }
  };
  raiz.classList.add("ativo");
  svg.addEventListener("pointermove", (e) => {
    const p = paraSvg(e);
    if (e.pointerType === "mouse") mouse = p;
    if (arrastando) {
      const lim = 100, dist = Math.hypot(p.x, p.y);
      const alvo = dist > lim ? {
        x: p.x / dist * lim,
        y: p.y / dist * lim
      } : p;
      if (anterior) {
        arrastando.v.x = alvo.x - anterior.x;
        arrastando.v.y = alvo.y - anterior.y;
      }
      arrastando.p.x = alvo.x;
      arrastando.p.y = alvo.y;
      anterior = alvo;
    }
    acordar();
  });
  svg.addEventListener("pointerleave", () => {
    if (!arrastando) mouse = null;
    acordar();
  });
  elPontos.forEach((el, i) => {
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      arrastando = pontos[i];
      anterior = paraSvg(e);
      svg.setPointerCapture(e.pointerId);
      raiz.classList.add("arrastando");
      el.classList.add("pego");
      acordar();
    });
  });
  const soltar = (e) => {
    if (!arrastando) return;
    // Solta com a velocidade do gesto, limitada para não sair voando
    const v = arrastando.v, s = Math.hypot(v.x, v.y);
    if (s > 14) {
      v.x = v.x / s * 14;
      v.y = v.y / s * 14;
    }
    arrastando = null;
    anterior = null;
    if (e.pointerType !== "mouse") mouse = null;
    raiz.classList.remove("arrastando");
    elPontos.forEach((el) => el.classList.remove("pego"));
    acordar();
  };
  svg.addEventListener("pointerup", soltar);
  svg.addEventListener("pointercancel", soltar);
  // Clique no vazio: onda nos anéis e um empurrão em todos os pontos
  svg.addEventListener("pointerdown", (e) => {
    if (arrastando) return;
    const c = paraSvg(e);
    for (const p of pontos) {
      const dx = p.p.x - c.x, dy = p.p.y - c.y, d = Math.hypot(dx, dy) || 1;
      const k = Math.max(3, 16 - d * .08);
      p.v.x += dx / d * k;
      p.v.y += dy / d * k;
    }
    vGiro += (c.x > 0 ? 1 : -1) * .02;
    elOnda.classList.remove("vai");
    void elOnda.getBoundingClientRect();
    elOnda.classList.add("vai");
    acordar();
  });
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    acordar();
  }).observe(svg);
  desenhar();
});
}
