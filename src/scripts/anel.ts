// Anel 3D de modelos em volta do logotipo (capa da Início, AnelModelos.astro).
// São dois aros iguais, girados juntos: o de trás só mostra o lado de dentro das fatias e o da frente só o lado
// de fora (backface-visibility). O logotipo fica entre os dois. Por quadro, mudam só duas transformações.
interface Item { imagem: string; link: string; titulo: string }

const VELOCIDADE = 0.12; // radianos por segundo
const limitar = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function iniciarAnel(reduzido: boolean) {
  const raiz = document.querySelector<HTMLElement>('[data-anel]');
  const tras = raiz?.querySelector<HTMLElement>('[data-anel-tras]');
  const frente = raiz?.querySelector<HTMLElement>('[data-anel-frente]');
  if (!raiz || !tras || !frente) return;
  const itens: Item[] = JSON.parse(raiz.dataset.anel || '[]');
  if (!itens.length) return;

  let aros: HTMLElement[] = [];
  let paineis: HTMLElement[][] = []; // fatias da frente, por modelo
  let raio = 0, largura = 0, altura = 0;
  let angulo = 0, veloc = reduzido ? 0 : VELOCIDADE * 2.5;
  let baseX = -16; // inclinação de repouso; no celular o anel abre mais para não cobrir o nome
  let inclX = baseX, inclZ = -20;
  let mouseX = 0, mouseY = 0;
  let sob = -1; // modelo sob o cursor
  let apertado = false, arrastou = false, ultimoX = 0, percorrido = 0;
  let entrou = reduzido;

  const montar = () => {
    const estreito = largura < 700;
    inclX = baseX = estreito ? -38 : -16;
    raio = estreito ? Math.min(largura * 0.43, altura * 0.3) : Math.min(largura * 0.34, altura * 0.6);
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
      const aro = document.createElement('div');
      aro.className = 'aro';
      modelos.forEach((m, i) => {
        for (let n = 0; n < porPainel; n++) {
          const f = document.createElement('div');
          f.className = entrou ? 'fatia acesa' : 'fatia';
          f.dataset.modelo = String(i);
          f.style.cssText = `width:${fatiaL + 1}px;height:${painelA}px;left:${-(fatiaL + 1) / 2}px;top:${-painelA / 2}px;transform:rotateY(${((i * porPainel + n + 0.5) * 2 * Math.PI) / total}rad) translateZ(${raio}px)${dentro ? ' rotateY(180deg)' : ''}`;
          const img = document.createElement('img');
          img.src = m.imagem;
          img.alt = '';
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

  const destacar = (i: number) => {
    if (i === sob) return;
    sob = i;
    paineis.forEach((fs, k) => fs.forEach((f) => {
      f.classList.toggle('sob', k === i);
      f.classList.toggle('apagada', i >= 0 && k !== i);
    }));
  };

  const modeloDe = (alvo: EventTarget | null) => {
    const f = (alvo as HTMLElement | null)?.closest?.<HTMLElement>('.fatia');
    return f ? Number(f.dataset.modelo) : -1;
  };

  new ResizeObserver(() => {
    const l = raiz.offsetWidth, a = raiz.offsetHeight;
    // no celular a barra do navegador muda a altura: só remonta se a diferença for grande
    if (!l || (l === largura && Math.abs(a - altura) < 120)) return;
    largura = l;
    altura = a;
    sob = -1;
    montar();
    desenhar();
  }).observe(raiz);

  /* Entrada: as fatias acendem em sequência depois que as letras sobem */
  if (!entrou) {
    const inicio = performance.now() + 450;
    const acender = (t: number) => {
      const p = limitar((t - inicio) / 1500, 0, 1);
      for (const aro of aros) {
        const ate = Math.floor(p * p * (3 - 2 * p) * aro.children.length);
        for (let i = 0; i < ate; i++) aro.children[i].classList.add('acesa');
      }
      if (p < 1) requestAnimationFrame(acender);
      else entrou = true;
    };
    requestAnimationFrame(acender);
  }

  /* Cursor: inclina o anel, destaca a capa e arrasta */
  const secao = raiz.parentElement || raiz;
  secao.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = raiz.getBoundingClientRect();
    mouseX = limitar((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
    mouseY = limitar((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
    if (!apertado && entrou) destacar(modeloDe(e.target));
  });
  secao.addEventListener('pointerleave', () => { mouseX = mouseY = 0; destacar(-1); });

  raiz.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    apertado = true;
    arrastou = false;
    ultimoX = e.clientX;
    percorrido = 0;
  });
  window.addEventListener('pointermove', (e) => {
    if (!apertado) return;
    const dx = e.clientX - ultimoX;
    ultimoX = e.clientX;
    percorrido += Math.abs(dx);
    if (percorrido <= 5) return;
    arrastou = true;
    destacar(-1);
    raiz.classList.add('arrastando');
    angulo += (dx / raio) * 1.2;
    veloc = limitar((dx / raio) * 60, -6, 6);
    if (reduzido) { veloc = 0; desenhar(); }
  });
  const soltar = () => { apertado = false; raiz.classList.remove('arrastando'); };
  window.addEventListener('pointerup', soltar);
  window.addEventListener('pointercancel', soltar);

  raiz.addEventListener('click', (e) => {
    const i = modeloDe(e.target);
    if (!arrastou && i >= 0) window.open(itens[i].link, '_blank', 'noopener');
  });

  if (reduzido) return;

  /* A rolagem empurra o giro */
  let ultimoY = window.scrollY;
  window.addEventListener('scroll', () => {
    const d = window.scrollY - ultimoY;
    ultimoY = window.scrollY;
    if (window.scrollY < altura) veloc = limitar(veloc + limitar(d, -80, 80) * 0.006, -5, 5);
  }, { passive: true });

  /* Só anima com a capa na tela */
  let quadro = 0, antes = 0;
  const passo = (t: number) => {
    const dt = Math.min(0.05, (t - antes) / 1000);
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
    if (e.isIntersecting) { antes = performance.now(); quadro = requestAnimationFrame(passo); }
  }).observe(raiz);
}
