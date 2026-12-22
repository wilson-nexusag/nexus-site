const VELOCIDADE = .12;
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export function iniciarAnel(reduzido) {
  const raiz = document.querySelector("[data-anel]");
  const tras = raiz?.querySelector("[data-anel-tras]");
  const frente = raiz?.querySelector("[data-anel-frente]");
  if (!raiz || !tras || !frente) return;
  const itens = JSON.parse(raiz.dataset.anel || "[]");
  if (!itens.length) return;
  let aros = [];
  let paineis = [];
  let raio = 0, largura = 0, altura = 0;
  let angulo = 0, veloc = reduzido ? 0 : VELOCIDADE * 2.5;
  let baseX = -16;
  let inclX = baseX, inclZ = -20;
  let mouseX = 0, mouseY = 0;
  let sob = -1;
  let apertado = false, arrastou = false, ultimoX = 0, percorrido = 0;
  let entrou = reduzido;
  const montar = () => {
    const estreito = largura < 700;
    inclX = baseX = estreito ? -38 : -16;
    raio = estreito ? Math.min(largura * .43, altura * .3) : Math.min(largura * .34, altura * .6);
    // no celular, menos capas e maiores; no resto, uma capa por modelo
    const modelos = estreito ? itens.slice(0, 9) : itens;
    const porPainel = estreito ? 7 : 8;
    const total = modelos.length * porPainel;
    const fatiaL = 2 * raio * Math.tan(Math.PI / total);
    const painelL = fatiaL * porPainel;
    const painelA = painelL / 1.6;
    for (const c of [tras, frente]) c.style.perspective = `${largura * 1.7}px`;
    aros = [];
    paineis = modelos.map(() => []);
    for (const camada of [tras, frente]) {
      const dentro = camada === tras;
      const aro = document.createElement("div");
      aro.className = "aro";
      modelos.forEach((m, i) => {
        for (let n = 0; n < porPainel; n++) {
          const f = document.createElement("div");
          f.className = entrou ? "fatia acesa" : "fatia";
          f.dataset.modelo = String(i);
          f.style.cssText = `width:${fatiaL + 1}px;height:${painelA}px;left:${-(fatiaL + 1) / 2}px;top:${-painelA / 2}px;transform:rotateY(${(i * porPainel + n + .5) * 2 * Math.PI / total}rad) translateZ(${raio}px)${dentro ? " rotateY(180deg)" : ""}`;
          const img = document.createElement("img");
          img.src = m.imagem;
          img.alt = "";
          img.draggable = false;
          // por dentro a ordem das fatias se inverte
          const pos = dentro ? porPainel - 1 - n : n;
          img.style.cssText = `left:${-pos * fatiaL}px;width:${painelL + 1}px;height:${painelA}px;transform-origin:${painelL / 2}px 50%`;
          f.append(img);
          aro.append(f);
          if (!dentro) paineis[i].push(f);
        }
      });
      camada.replaceChildren(aro);
      aros.push(aro);
    }
  };
  const desenhar = () => {
    const t = `rotateZ(${inclZ.toFixed(2)}deg) rotateX(${inclX.toFixed(2)}deg) rotateY(${angulo.toFixed(4)}rad)`;
    for (const a of aros) a.style.transform = t;
  };
  const destacar = (i) => {
    if (i === sob) return;
    sob = i;
    paineis.forEach((fs, k) => fs.forEach((f) => {
      f.classList.toggle("sob", k === i);
      f.classList.toggle("apagada", i >= 0 && k !== i);
    }));
  };
  const modeloDe = (alvo) => {
    const f = alvo?.closest?.(".fatia");
    return f ? Number(f.dataset.modelo) : -1;
  };
  new ResizeObserver(() => {
    const l = raiz.offsetWidth, a = raiz.offsetHeight;
    // no celular a barra do navegador muda a altura: só remonta se a diferença for grande
    if (!l || l === largura && Math.abs(a - altura) < 120) return;
    largura = l;
    altura = a;
    sob = -1;
    montar();
    desenhar();
  }).observe(raiz);
  /* Entrada: as fatias acendem em sequência depois que as letras sobem */
  if (!entrou) {
    const inicio = performance.now() + 450;
    const acender = (t) => {
      const p = limitar((t - inicio) / 1500, 0, 1);
      for (const aro of aros) {
        const ate = Math.floor(p * p * (3 - 2 * p) * aro.children.length);
        for (let i = 0; i < ate; i++) aro.children[i].classList.add("acesa");
      }
      if (p < 1) requestAnimationFrame(acender);
      else entrou = true;
    };
    requestAnimationFrame(acender);
  }
  /* Cursor: inclina o anel, destaca a capa e arrasta */
  const secao = raiz.parentElement || raiz;
  secao.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = raiz.getBoundingClientRect();
    mouseX = limitar((e.clientX - r.left) / r.width - .5, -.5, .5);
    mouseY = limitar((e.clientY - r.top) / r.height - .5, -.5, .5);
    if (!apertado && entrou) destacar(modeloDe(e.target));
  });
  secao.addEventListener("pointerleave", () => {
    mouseX = mouseY = 0;
    destacar(-1);
  });
  raiz.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    apertado = true;
    arrastou = false;
    ultimoX = e.clientX;
    percorrido = 0;
  });
  window.addEventListener("pointermove", (e) => {
    if (!apertado) return;
    const dx = e.clientX - ultimoX;
    ultimoX = e.clientX;
    percorrido += Math.abs(dx);
    if (percorrido <= 5) return;
    arrastou = true;
    destacar(-1);
    raiz.classList.add("arrastando");
    angulo += dx / raio * 1.2;
    veloc = limitar(dx / raio * 60, -6, 6);
    if (reduzido) {
      veloc = 0;
      desenhar();
    }
  });
  const soltar = () => {
    apertado = false;
    raiz.classList.remove("arrastando");
  };
  window.addEventListener("pointerup", soltar);
  window.addEventListener("pointercancel", soltar);
  raiz.addEventListener("click", (e) => {
    const i = modeloDe(e.target);
    if (arrastou || i < 0) return;
    // abre a página do modelo em /projetos: um link de verdade, para passar pela transição de página
    const a = document.createElement("a");
    a.href = itens[i].link;
    a.textContent = itens[i].titulo;
    a.hidden = true;
    if (e.ctrlKey || e.metaKey) a.target = "_blank";
    raiz.append(a);
    a.click();
    a.remove();
  });
  if (reduzido) return;
  /* A rolagem empurra o giro */
  let ultimoY = window.scrollY;
  window.addEventListener("scroll", () => {
    const d = window.scrollY - ultimoY;
    ultimoY = window.scrollY;
    if (window.scrollY < altura) veloc = limitar(veloc + limitar(d, -80, 80) * .006, -5, 5);
  }, { passive: true });
  /* Só anima com a capa na tela */
  let quadro = 0, antes = 0;
  const passo = (t) => {
    const dt = Math.min(.05, (t - antes) / 1e3);
    antes = t;
    const alvo = sob >= 0 || apertado ? 0 : VELOCIDADE;
    veloc += (alvo - veloc) * Math.min(1, dt * (sob >= 0 ? 4 : 1.2));
    if (!arrastou || !apertado) angulo += veloc * dt;
    const k = Math.min(1, dt * 2);
    inclX += (baseX + mouseY * 7 - inclX) * k;
    inclZ += (-20 - mouseX * 4 - inclZ) * k;
    desenhar();
    quadro = requestAnimationFrame(passo);
  };
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(quadro);
    if (e.isIntersecting) {
      antes = performance.now();
      quadro = requestAnimationFrame(passo);
    }
  }).observe(raiz);
}
