/* "Nossos clientes" (Início): faixa de logos que anda sozinha (a animação é do CSS, em site/css/clientes.css).
   - Com o mouse em cima de uma logo, ela ganha as próprias cores e cresce de leve (classe .acesa).
   - Com o mouse em cima da faixa, ela desacelera devagar até quase parar e, ao sair, volta ao ritmo.
   - A faixa pode ser arrastada para os dois lados, com o mouse ou o dedo (a mãozinha abre e fecha). Ao
     soltar, ela segue com o embalo do arraste e volta aos poucos ao próprio ritmo.
   - Sem mouse (celular), a logo que passa pelo meio da faixa acende sozinha.
   O arraste mexe no tempo da animação do CSS: puxar meia faixa equivale a uma volta inteira, então o laço
   continua sem emenda. Sem JS, a faixa anda do mesmo jeito e o :hover acende a logo. */

const LENTO = 0.15;    // velocidade da faixa com o mouse em cima (1 = normal)
const SUAVE = 0.05;    // quanto a velocidade se aproxima do alvo a cada quadro
const ATRITO = 0.94;   // quanto do embalo sobra a cada quadro depois de soltar
const LIMIAR = 4;      // pixels de movimento até virar arraste (abaixo disso, é só um toque)

export function iniciarClientes(reduzido, podeHover) {
  document.querySelectorAll(".faixa[data-c-clientes]").forEach((faixa) => montar(faixa, reduzido, podeHover));
}

function montar(faixa, reduzido, podeHover) {
  const trilho = faixa.querySelector(".trilho");
  const logos = [...faixa.querySelectorAll(".logo")];
  if (!trilho || !logos.length) return;

  let arrasto = null;    // { id, x, ultimoX, ultimoT, ativo } enquanto segura
  let embalo = 0;        // pixels por quadro que sobram depois de soltar

  if (podeHover) {
    for (const logo of logos) {
      logo.addEventListener("pointerenter", () => { if (!arrasto?.ativo) logo.classList.add("acesa"); });
      logo.addEventListener("pointerleave", () => logo.classList.remove("acesa"));
    }
  }

  if (reduzido) return;
  const anim = trilho.getAnimations?.()[0];
  if (!anim) return;
  const duracao = Number(anim.effect?.getTiming().duration) || 52000;

  // anda a faixa dx pixels (positivo = para a direita), dando a volta nas pontas
  const deslocar = (dx) => {
    const meia = trilho.scrollWidth / 2;
    if (!meia) return;
    const t = (Number(anim.currentTime) || 0) - (dx / meia) * duracao;
    anim.currentTime = ((t % duracao) + duracao) % duracao;
  };

  // ---------- arraste ----------
  faixa.addEventListener("dragstart", (e) => e.preventDefault());
  faixa.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    arrasto = { id: e.pointerId, x: e.clientX, ultimoX: e.clientX, ultimoT: performance.now(), ativo: false };
    embalo = 0;
  });
  faixa.addEventListener("pointermove", (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    if (!arrasto.ativo) {
      if (Math.abs(e.clientX - arrasto.x) < LIMIAR) return;
      arrasto.ativo = true;
      faixa.setPointerCapture(e.pointerId);
      faixa.classList.add("arrastando");
      logos.forEach((l) => l.classList.remove("acesa"));
    }
    const agora = performance.now();
    const dx = e.clientX - arrasto.ultimoX;
    deslocar(dx);
    // embalo em pixels por quadro (16 ms), suavizado para não pular com um evento isolado
    const dt = Math.max(agora - arrasto.ultimoT, 1);
    embalo = embalo * 0.6 + (dx / dt) * 16 * 0.4;
    arrasto.ultimoX = e.clientX;
    arrasto.ultimoT = agora;
  });
  const soltar = (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    // parado antes de soltar: sem embalo
    if (performance.now() - arrasto.ultimoT > 90) embalo = 0;
    if (!arrasto.ativo) embalo = 0;
    faixa.classList.remove("arrastando");
    if (faixa.hasPointerCapture?.(e.pointerId)) faixa.releasePointerCapture(e.pointerId);
    arrasto = null;
  };
  faixa.addEventListener("pointerup", soltar);
  faixa.addEventListener("pointercancel", soltar);

  // ---------- ritmo ----------
  let visivel = false, emCima = false, rodando = false;
  let vel = 1, ultimoMeio = 0, acesa = null;

  // sem mouse: acende a logo mais perto do meio da faixa
  const acenderDoMeio = (agora) => {
    if (podeHover || agora - ultimoMeio < 200) return;
    ultimoMeio = agora;
    const f = faixa.getBoundingClientRect();
    const meio = f.left + f.width / 2;
    let melhor = null, dist = Infinity;
    for (const l of logos) {
      const r = l.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - meio);
      if (d < dist) { dist = d; melhor = l; }
    }
    if (melhor === acesa) return;
    acesa?.classList.remove("acesa");
    melhor?.classList.add("acesa");
    acesa = melhor;
  };

  const quadro = (agora) => {
    if (!visivel) { rodando = false; return; }
    if (arrasto?.ativo) {
      // segurando: a faixa obedece só à mão
      vel = 0;
    } else {
      if (Math.abs(embalo) > 0.05) { deslocar(embalo); embalo *= ATRITO; } else embalo = 0;
      // com embalo, o ritmo próprio volta só depois que ele quase acabou
      const alvo = embalo ? 0 : (emCima ? LENTO : 1);
      vel += (alvo - vel) * SUAVE;
    }
    anim.playbackRate = vel;
    acenderDoMeio(agora);
    requestAnimationFrame(quadro);
  };
  const ligar = () => { if (!rodando) { rodando = true; requestAnimationFrame(quadro); } };

  if (podeHover) {
    faixa.addEventListener("pointerenter", () => { emCima = true; });
    faixa.addEventListener("pointerleave", () => { emCima = false; });
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      visivel ? anim.play() : anim.pause();
      if (visivel) ligar();
    }).observe(faixa);
  } else { visivel = true; ligar(); }
}
