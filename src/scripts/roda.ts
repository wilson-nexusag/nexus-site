// Roda de modelos ([data-roda], componente RodaModelos.astro). Porte em JS puro do "Works Wheel".
//
// Tudo é um número só, turn: 0 é o anel, 1 é o tambor com a peça 0 na frente, e cada inteiro depois disso é mais uma
// peça girada. Quem manda é a rolagem da página: a roda fica presa (sticky) no centro da tela enquanto a página passa
// pelo trilho, e a posição no trilho vira o alvo de turn. Por isso a rolagem rápida não "escapa" da roda: ela só gira
// mais depressa, e só depois da última peça a página segue. Quando a rolagem para no meio do trilho, a página assenta
// na peça mais perto, para a roda não ficar entre duas capas.
//
// Uma passada por quadro aproxima turn do alvo e escreve os transforms direto no DOM; com a roda parada, o laço dorme.
// Setas, a lista e um clique numa capa fora da frente rolam a página até a peça; na capa da frente, o link abre o site.
import type Lenis from 'lenis';

/* Geometria: o cartão se mede pela roda, e o resto se mede pelo cartão. */
const CARD_H = 0.38; // altura do cartão da frente, em relação à roda
const CARD_MAX_W = 0.34; // ... mas nunca mais largo que isto da largura da roda
const CARD_MAX_W_ESTREITA = 0.62; // ... ou isto, numa roda com menos de 700 px
const CARD_RATIO = 1.6; // largura / altura (as capas do portfólio são 16:10)
const STEP = 40; // graus entre os cartões no tambor
const DRUM = 2.22; // raio do tambor, em alturas de cartão
const LENS = 2.7; // distância da perspectiva
const RING_R = 1.14; // raio do anel
const BOW = 1.82; // o arco que puxa os vizinhos para a esquerda
const TITLE = 0.124; // rótulo do anel e nome da peça da frente
const INDEX = 0.042; // a lista à direita
const MIN_TITLE = 18;
const MIN_INDEX = 12;
const CULL = 1.6; // quantas peças de cada lado da frente ainda vale desenhar

/* Sensação */
const EASE = 0.14; // fração da distância fechada por quadro (a 60 Hz)
const SETTLE = 160; // silêncio da rolagem, em ms, antes de assentar numa peça
const SNAP_MIN = 0.02; // abaixo disso (em peças) a roda já está assentada

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (deg: number) => (deg * Math.PI) / 180;
const bowAt = (drumDeg: number, bow: number) => -bow * (1 - Math.cos(rad(drumDeg)));

function place(ringDeg: number, drumDeg: number, ringR: number, drumR: number, bow: number, m: number) {
  return (
    `translateX(${m * bowAt(drumDeg, bow)}px)` +
    ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * ringR}px)` +
    ` rotateX(${m * drumDeg}deg) translateZ(${m * drumR}px)`
  );
}

function iniciarRoda(trilho: HTMLElement, lenis: Lenis | null) {
  const stage = trilho.querySelector<HTMLElement>('.ww-stage');
  const wheel = trilho.querySelector<HTMLElement>('.ww-wheel');
  const label = trilho.querySelector<HTMLElement>('.ww-label');
  const title = trilho.querySelector<HTMLElement>('.ww-title');
  const nome = trilho.querySelector<HTMLElement>('[data-roda-titulo]');
  const desc = trilho.querySelector<HTMLElement>('[data-roda-descricao]');
  const index = trilho.querySelector<HTMLElement>('.ww-index');
  const cards = [...trilho.querySelectorAll<HTMLAnchorElement>('.ww-card')];
  const links = [...trilho.querySelectorAll<HTMLAnchorElement>('[data-roda-ir]')];
  if (!stage || !wheel || !cards.length) return;

  const count = cards.length;
  const last = count - 1;
  const stops = last + 1; // o anel é a parada 0; a última peça, a parada `stops`
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = query.matches;
  query.addEventListener('change', () => (reduced = query.matches));

  let turn = 0;
  let target = 0;
  let active = -1;
  let frame = 0;
  let then = 0;
  let g = { cardW: 0, cardH: 0, ringR: 0, ringScale: 1, drumR: 0, bow: 0 };

  const setActive = (n: number) => {
    if (n === active) return;
    active = n;
    cards.forEach((c, i) => c.setAttribute('aria-selected', String(i === n)));
    links.forEach((l, i) => (i === n ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current')));
    stage.setAttribute('aria-activedescendant', cards[n].id);
    if (nome) nome.textContent = cards[n].dataset.titulo ?? '';
    if (desc) desc.textContent = cards[n].dataset.descricao ?? '';
  };

  const paint = () => {
    const m = clamp(turn, 0, 1);
    const pos = Math.max(0, turn - 1);
    wheel.style.transform = `translateZ(${-m * g.drumR}px)`;
    for (let i = 0; i < count; i++) {
      const card = cards[i];
      const d = i - pos;
      card.style.transform = place(d * (360 / count), d * STEP, g.ringR, g.drumR, g.bow, m);
      const hidden = m > 0.5 && Math.abs(d) > CULL;
      card.style.opacity = hidden ? '0' : '1';
      card.style.visibility = hidden ? 'hidden' : '';
      card.style.zIndex = String(Math.round(100 - Math.abs(d) * 2));
      const face = card.firstElementChild as HTMLElement | null;
      if (face) face.style.transform = `scale(${lerp(g.ringScale, 1, m)})`;
    }
    if (label) label.style.opacity = String(1 - m);
    if (title) title.style.opacity = String(m);
    return clamp(Math.round(pos), 0, last);
  };

  const step = (now: number) => {
    frame = 0;
    const dt = then ? Math.min((now - then) / 1000, 0.1) : 1 / 60;
    then = now;
    const gap = target - turn;
    if (Math.abs(gap) < 0.0005) turn = target;
    else turn += gap * (reduced ? 1 : 1 - Math.pow(1 - EASE, dt * 60));
    setActive(paint());
    if (turn !== target) frame = requestAnimationFrame(step);
    else then = 0;
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(step);
  };

  /* O trilho: onde ele começa na página e quanto dá para rolar dentro dele. */
  const trilhoTopo = () => trilho.getBoundingClientRect().top + window.scrollY;
  const trilhoCurso = () => Math.max(trilho.offsetHeight - window.innerHeight, 1);
  const alvoDaRolagem = () => clamp((window.scrollY - trilhoTopo()) / trilhoCurso(), 0, 1) * stops;

  /** Rola a página até a parada n (0 é o anel). */
  const irPara = (n: number) => {
    const y = trilhoTopo() + (clamp(n, 0, stops) / stops) * trilhoCurso();
    if (lenis && !reduced) lenis.scrollTo(y, { duration: 0.9 });
    else window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
  };

  /* A rolagem manda na roda. Parou no meio do trilho: assenta na peça mais perto. */
  let settling = 0;
  const aoRolar = () => {
    target = alvoDaRolagem();
    wake();
    window.clearTimeout(settling);
    settling = window.setTimeout(() => {
      const t = alvoDaRolagem();
      const near = Math.round(t);
      if (t > 0 && t < stops && Math.abs(t - near) > SNAP_MIN) irPara(near);
    }, SETTLE);
  };
  window.addEventListener('scroll', aoRolar, { passive: true });

  // mede pelo clientWidth/clientHeight da roda, não pela tela
  const medir = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!h) return;
    const cardW = Math.min(h * CARD_H * CARD_RATIO, w * (w < 700 ? CARD_MAX_W_ESTREITA : CARD_MAX_W));
    const cardH = cardW / CARD_RATIO;
    const ringR = cardH * RING_R;
    const ringScale = clamp((((2 * Math.PI * ringR) / count) * 0.82) / (cardW || 1), 0.16, 1);
    g = { cardW, cardH, ringR, ringScale, drumR: cardH * DRUM, bow: cardH * BOW };
    stage.style.perspective = `${cardH * LENS}px`;
    for (const c of cards) {
      c.style.width = `${cardW}px`;
      c.style.height = `${cardH}px`;
      c.style.marginLeft = `${-cardW / 2}px`;
      c.style.marginTop = `${-cardH / 2}px`;
    }
    const t = `${Math.max(cardH * TITLE, MIN_TITLE)}px`;
    if (label) label.style.fontSize = t;
    if (title) title.style.fontSize = t;
    if (index) index.style.fontSize = `${Math.max(cardH * INDEX, MIN_INDEX)}px`;
    setActive(paint());
  };

  // o trilho ganha altura com a classe: depois disso a página mudou de tamanho
  trilho.classList.add('pronta');
  lenis?.resize();
  new ResizeObserver(medir).observe(stage);
  medir();
  // abrindo a página já no meio do trilho (recarregar, voltar), a roda começa onde a rolagem está
  turn = target = alvoDaRolagem();
  setActive(paint());

  /* Teclado na roda: as setas andam uma peça; nas pontas, a página rola normalmente. */
  stage.addEventListener('keydown', (e) => {
    const at = Math.round(alvoDaRolagem());
    let n: number;
    if (e.key === 'ArrowDown') n = at + 1;
    else if (e.key === 'ArrowUp') n = at - 1;
    else if (e.key === 'Home') n = 0;
    else if (e.key === 'End') n = stops;
    else if (e.key === 'Enter' && at >= 1) {
      cards[at - 1]?.click();
      e.preventDefault();
      return;
    } else return;
    if (n < 0 || n > stops) return;
    e.preventDefault();
    irPara(n);
  });

  /* Capa fora da frente: rola até ela. Na frente: o link segue. */
  cards.forEach((card, i) =>
    card.addEventListener('click', (e) => {
      if (Math.round(alvoDaRolagem()) === i + 1) return;
      e.preventDefault();
      irPara(i + 1);
    }),
  );

  /* A lista leva a roda até a peça (sem JS, são links para o site) */
  links.forEach((link, i) =>
    link.addEventListener('click', (e) => {
      e.preventDefault();
      irPara(i + 1);
    }),
  );
}

export function iniciarRodas(lenis: Lenis | null) {
  document.querySelectorAll<HTMLElement>('[data-roda]').forEach((el) => iniciarRoda(el, lenis));
}
