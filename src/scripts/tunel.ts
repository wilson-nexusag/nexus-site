// Túnel 3D de criativos em Projetos (ver TunelCriativos.astro). Versão sem React do Perspective Tunnel Hero:
// as molas do framer-motion viram uma mola simulada a cada quadro, e os useTransform viram interpolações lineares.
//
// A rolagem do mouse ou do trackpad (e o arraste do dedo) anda pelo túnel sem rolar a página. Nas pontas, no começo
// subindo e no fim descendo, a rolagem volta para a página. Como o túnel fica no meio da página (e não no topo),
// ele só segura a rolagem quando ocupa a maior parte da tela, e nesse momento se encaixa nela.
import type Lenis from 'lenis';

// quanto do túnel anda por pixel rolado (1250 px de rolagem para a viagem inteira) e por pixel arrastado no celular
const WHEEL_SPEED = 0.0008;
const TOUCH_SPEED = 0.002;
const CAMERA_SPRING = { stiffness: 60, damping: 25, mass: 0.5, restDelta: 0.001 };
const TRAVEL_SPRING = { stiffness: 80, damping: 30, mass: 1, restDelta: 0.0001 };

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Interpolação linear por trechos, presa às pontas (como o useTransform). */
function interpolar(v: number, entrada: number[], saida: number[]) {
  if (v <= entrada[0]) return saida[0];
  const ultimo = entrada.length - 1;
  if (v >= entrada[ultimo]) return saida[ultimo];
  let i = 1;
  while (v > entrada[i]) i++;
  const t = (v - entrada[i - 1]) / (entrada[i] - entrada[i - 1]);
  return saida[i - 1] + (saida[i] - saida[i - 1]) * t;
}

/** Mola amortecida que segue um alvo (o useSpring), integrada em passos pequenos para ficar estável. */
class Mola {
  valor = 0;
  alvo = 0;
  velocidade = 0;
  constructor(private p: { stiffness: number; damping: number; mass: number; restDelta: number }) {}
  passo(dt: number) {
    if (this.parada()) return;
    const passos = Math.max(1, Math.ceil(dt / (1 / 240)));
    const h = dt / passos;
    for (let i = 0; i < passos; i++) {
      const forca = -this.p.stiffness * (this.valor - this.alvo) - this.p.damping * this.velocidade;
      this.velocidade += (forca / this.p.mass) * h;
      this.valor += this.velocidade * h;
    }
    if (Math.abs(this.valor - this.alvo) < this.p.restDelta && Math.abs(this.velocidade) < this.p.restDelta * 10) {
      this.valor = this.alvo;
      this.velocidade = 0;
    }
  }
  parada() {
    return this.valor === this.alvo && this.velocidade === 0;
  }
  pular(v: number) {
    this.valor = this.alvo = v;
    this.velocidade = 0;
  }
}

interface Cartao {
  el: HTMLElement;
  angleCos: number;
  angleSin: number;
  radiusFactorX: number;
  radiusFactorY: number;
  rotationZ: number;
  index: number;
}

export function iniciarTunel(lenis: Lenis | null, reduzido: boolean) {
  document.querySelectorAll<HTMLElement>('[data-tunel]').forEach((root) => {
    const copy = root.querySelector<HTMLElement>('[data-tunel-copy]');
    const hint = root.querySelector<HTMLElement>('[data-tunel-hint]');

    // os cartões espalhados pelo ângulo de ouro, cada um com o próprio raio e uma inclinação
    const cartoes: Cartao[] = [...root.querySelectorAll<HTMLElement>('[data-tunel-card]')].map((el, i) => {
      const goldenAngle = i * 137.5 * (Math.PI / 180);
      return {
        el,
        angleCos: Math.cos(goldenAngle),
        angleSin: Math.sin(goldenAngle),
        radiusFactorX: 0.28 + (i % 3) * 0.08,
        radiusFactorY: 0.26 + (i % 2) * 0.09,
        rotationZ: (i % 2 === 0 ? 1 : -1) * (3 + (i % 5) * 2),
        index: i,
      };
    });
    const total = cartoes.length;

    // o tamanho do próprio túnel (antes de medir, o de um desktop)
    const stage = { width: 1440, height: 900, isMobile: false };
    const medir = () => {
      stage.width = root.clientWidth;
      stage.height = root.clientHeight;
      stage.isMobile = stage.width < 768;
      const width = stage.isMobile
        ? Math.max(130, Math.min(180, stage.width * 0.38))
        : Math.max(180, Math.min(270, stage.width * 0.18));
      cartoes.forEach((c) => (c.el.style.width = `${width}px`));
      root.style.perspective = stage.isMobile ? '900px' : '1200px';
      root.style.setProperty('--pt-vmin', `${Math.min(stage.width, stage.height) / 100}px`);
      pedirQuadro();
    };

    // travel: onde a rolagem pôs o túnel (alvo), com a mola que suaviza a viagem
    const travel = new Mola(TRAVEL_SPRING);
    const pointerX = new Mola(CAMERA_SPRING);
    const pointerY = new Mola(CAMERA_SPRING);

    const desenhar = () => {
      const t = travel.valor;
      if (copy) {
        copy.style.opacity = String(interpolar(t, [0, 0.12, 0.85, 1], [0.25, 1, 1, 0]));
        copy.style.transform = `scale(${interpolar(t, [0, 0.5, 1], [0.7, 1, 1.35])})`;
      }
      if (hint) hint.style.opacity = String(interpolar(t, [0, 0.12], [1, 0]));

      // cada cartão faz a viagem dele em 55% do túnel, e o próximo sai um pouco depois
      const span = 0.55;
      const farZ = stage.isMobile ? -1200 : -1700;
      const nearZ = stage.isMobile ? 350 : 500;
      const pan = stage.isMobile ? 20 : 45;
      for (const c of cartoes) {
        const start = (c.index / total) * (1 - span);
        const local = interpolar(t, [start, start + span], [0, 1]);
        const z = farZ + (nearZ - farZ) * local;
        const opacity = interpolar(local, [0, 0.18, 0.82, 0.98], [0, 1, 1, 0]);
        const x = c.angleCos * (stage.width * c.radiusFactorX) - pointerX.valor * pan;
        const y = c.angleSin * (stage.height * c.radiusFactorY) - pointerY.valor * pan;
        c.el.style.opacity = String(opacity);
        c.el.style.visibility = opacity > 0 ? 'visible' : 'hidden';
        c.el.style.zIndex = String(c.index + 1);
        c.el.style.transform = `translate3d(calc(-50% + ${x}px), calc(-50% + ${y}px), ${z}px) rotateZ(${c.rotationZ}deg)`;
      }
    };

    // um laço de quadros que só corre enquanto alguma mola anda
    let quadro = 0;
    let ultimo = 0;
    const tick = (agora: number) => {
      const dt = ultimo ? Math.min(0.064, (agora - ultimo) / 1000) : 1 / 60;
      ultimo = agora;
      travel.passo(dt);
      pointerX.passo(dt);
      pointerY.passo(dt);
      desenhar();
      if (travel.parada() && pointerX.parada() && pointerY.parada()) {
        quadro = 0;
        ultimo = 0;
        return;
      }
      quadro = requestAnimationFrame(tick);
    };
    const pedirQuadro = () => {
      if (!quadro) quadro = requestAnimationFrame(tick);
    };

    // o túnel só segura a rolagem quando ocupa a maior parte da tela; aí ele se encaixa nela
    let encaixando = false;
    const pronto = () => {
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight;
      return r.top <= vh * 0.35 && r.bottom >= vh * 0.65;
    };
    const encaixar = () => {
      if (encaixando || Math.abs(root.getBoundingClientRect().top) < 2) return;
      encaixando = true;
      if (lenis) {
        lenis.scrollTo(root, { duration: 0.6, lock: true, force: true, onComplete: () => (encaixando = false) });
      } else {
        root.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'start' });
        window.setTimeout(() => (encaixando = false), 500);
      }
    };

    // a rolagem anda pelo túnel; nas pontas ela não é consumida e a página rola
    const advance = (delta: number) => {
      if (!pronto()) return false;
      const current = travel.alvo;
      const next = clamp01(current + delta);
      if (next === current) return false;
      encaixar();
      travel.alvo = next;
      pedirQuadro();
      return true;
    };

    root.addEventListener(
      'wheel',
      (e) => {
        if (e.ctrlKey) return; // o zoom de pinça do trackpad
        const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? root.clientHeight : 1;
        if (advance(e.deltaY * unit * WHEEL_SPEED)) {
          e.preventDefault();
          e.stopPropagation(); // a rolagem suave (Lenis) escuta na janela: não deixa ela rolar a página junto
        }
      },
      { passive: false },
    );

    let lastY: number | null = null;
    root.addEventListener('touchstart', (e) => { lastY = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
    root.addEventListener(
      'touchmove',
      (e) => {
        if (lastY === null || e.touches.length !== 1) return;
        const y = e.touches[0].clientY;
        const moved = advance((lastY - y) * TOUCH_SPEED);
        lastY = y;
        if (moved && e.cancelable) e.preventDefault();
      },
      { passive: false },
    );
    const onTouchEnd = () => { lastY = null; };
    root.addEventListener('touchend', onTouchEnd);
    root.addEventListener('touchcancel', onTouchEnd);

    // a câmera: a posição do mouse na janela, de -1 a 1 nos dois eixos, com uma mola
    if (!reduzido) {
      window.addEventListener(
        'pointermove',
        (e) => {
          pointerX.alvo = (e.clientX / window.innerWidth - 0.5) * 2;
          pointerY.alvo = (e.clientY / window.innerHeight - 0.5) * 2;
          if (visivel) pedirQuadro();
        },
        { passive: true },
      );
    }

    // autoPlay: o túnel anda pelo tempo e, no fim, volta ao começo de uma vez; só enquanto está na tela
    let visivel = false;
    const autoPlay = root.hasAttribute('data-autoplay') && !reduzido;
    const duracao = Number(root.dataset.duracao) || 14;
    let auto = 0;
    let autoUltimo = 0;
    const autoTick = (agora: number) => {
      const dt = autoUltimo ? Math.min(0.1, (agora - autoUltimo) / 1000) : 0;
      autoUltimo = agora;
      const next = travel.alvo + dt / duracao;
      if (next >= 1) travel.pular(0);
      else travel.alvo = next;
      pedirQuadro();
      auto = requestAnimationFrame(autoTick);
    };
    const sincronizarAuto = () => {
      cancelAnimationFrame(auto);
      autoUltimo = 0;
      if (autoPlay && visivel && !document.hidden) auto = requestAnimationFrame(autoTick);
    };
    new IntersectionObserver(([e]) => {
      visivel = e.isIntersecting;
      sincronizarAuto();
      if (visivel) pedirQuadro();
    }).observe(root);
    document.addEventListener('visibilitychange', sincronizarAuto);

    new ResizeObserver(medir).observe(root);
    medir();
    desenhar();
  });
}
