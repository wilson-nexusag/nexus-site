/* Geometria: o cartão se mede pela roda, e o resto se mede pelo cartão. */
const CARD_H = .38;
const CARD_MAX_W = .34;
const CARD_MAX_W_ESTREITA = .62;
const CARD_RATIO = 1.6;
const STEP = 40;
const DRUM = 2.22;
const LENS = 2.7;
const RING_R = 1.14;
const BOW = 1.82;
const TITLE = .124;
const INDEX = .042;
const MIN_TITLE = 18;
const MIN_INDEX = 12;
const CULL = 1.6;
/* Sensação */
const EASE = .14;
const SETTLE = 160;
const SNAP_MIN = .02;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rad = (deg) => deg * Math.PI / 180;
const bowAt = (drumDeg, bow) => -bow * (1 - Math.cos(rad(drumDeg)));
function place(ringDeg, drumDeg, ringR, drumR, bow, m) {
  return `translateX(${m * bowAt(drumDeg, bow)}px)` + ` rotateZ(${(1 - m) * ringDeg}deg) translateY(${-(1 - m) * ringR}px)` + ` rotateX(${m * drumDeg}deg) translateZ(${m * drumR}px)`;
}
function iniciarRoda(trilho, lenis) {
  const stage = trilho.querySelector(".ww-stage");
  const wheel = trilho.querySelector(".ww-wheel");
  const label = trilho.querySelector(".ww-label");
  const title = trilho.querySelector(".ww-title");
  const nome = trilho.querySelector("[data-roda-titulo]");
  const desc = trilho.querySelector("[data-roda-descricao]");
  const index = trilho.querySelector(".ww-index");
  const cards = [...trilho.querySelectorAll(".ww-card")];
  const links = [...trilho.querySelectorAll("[data-roda-ir]")];
  if (!stage || !wheel || !cards.length) return;
  const count = cards.length;
  const last = count - 1;
  const stops = last + 1;
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = query.matches;
  query.addEventListener("change", () => reduced = query.matches);
  let turn = 0;
  let target = 0;
  let active = -1;
  let frame = 0;
  let then = 0;
  let g = {
    cardW: 0,
    cardH: 0,
    ringR: 0,
    ringScale: 1,
    drumR: 0,
    bow: 0
  };
  const setActive = (n) => {
    if (n === active) return;
    active = n;
    cards.forEach((c, i) => c.setAttribute("aria-selected", String(i === n)));
    links.forEach((l, i) => i === n ? l.setAttribute("aria-current", "true") : l.removeAttribute("aria-current"));
    stage.setAttribute("aria-activedescendant", cards[n].id);
    if (nome) nome.textContent = cards[n].dataset.titulo ?? "";
    if (desc) desc.textContent = cards[n].dataset.descricao ?? "";
  };
  const paint = () => {
    const m = clamp(turn, 0, 1);
    const pos = Math.max(0, turn - 1);
    wheel.style.transform = `translateZ(${-m * g.drumR}px)`;
    for (let i = 0; i < count; i++) {
      const card = cards[i];
      const d = i - pos;
      card.style.transform = place(d * (360 / count), d * STEP, g.ringR, g.drumR, g.bow, m);
      const hidden = m > .5 && Math.abs(d) > CULL;
      card.style.opacity = hidden ? "0" : "1";
      card.style.visibility = hidden ? "hidden" : "";
      card.style.zIndex = String(Math.round(100 - Math.abs(d) * 2));
      const face = card.firstElementChild;
      if (face) face.style.transform = `scale(${lerp(g.ringScale, 1, m)})`;
    }
    if (label) label.style.opacity = String(1 - m);
    if (title) title.style.opacity = String(m);
    return clamp(Math.round(pos), 0, last);
  };
  const step = (now) => {
    frame = 0;
    const dt = then ? Math.min((now - then) / 1e3, .1) : 1 / 60;
    then = now;
    const gap = target - turn;
    if (Math.abs(gap) < 5e-4) turn = target;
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
  const irPara = (n) => {
    const y = trilhoTopo() + clamp(n, 0, stops) / stops * trilhoCurso();
    if (lenis && !reduced) lenis.scrollTo(y, { duration: .9 });
    else window.scrollTo({
      top: y,
      behavior: reduced ? "auto" : "smooth"
    });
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
  window.addEventListener("scroll", aoRolar, { passive: true });
  // mede pelo clientWidth/clientHeight da roda, não pela tela
  const medir = () => {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!h) return;
    const cardW = Math.min(h * CARD_H * CARD_RATIO, w * (w < 700 ? CARD_MAX_W_ESTREITA : CARD_MAX_W));
    const cardH = cardW / CARD_RATIO;
    const ringR = cardH * RING_R;
    const ringScale = clamp(2 * Math.PI * ringR / count * .82 / (cardW || 1), .16, 1);
    g = {
      cardW,
      cardH,
      ringR,
      ringScale,
      drumR: cardH * DRUM,
      bow: cardH * BOW
    };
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
  trilho.classList.add("pronta");
  lenis?.resize();
  new ResizeObserver(medir).observe(stage);
  medir();
  // abrindo a página já no meio do trilho (recarregar, voltar), a roda começa onde a rolagem está
  turn = target = alvoDaRolagem();
  setActive(paint());
  /* Teclado na roda: as setas andam uma peça; nas pontas, a página rola normalmente. */
  stage.addEventListener("keydown", (e) => {
    const at = Math.round(alvoDaRolagem());
    let n;
    if (e.key === "ArrowDown") n = at + 1;
    else if (e.key === "ArrowUp") n = at - 1;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = stops;
    else if (e.key === "Enter" && at >= 1) {
      cards[at - 1]?.click();
      e.preventDefault();
      return;
    } else return;
    if (n < 0 || n > stops) return;
    e.preventDefault();
    irPara(n);
  });
  /* Capa fora da frente: rola até ela. Na frente: o link segue. */
  cards.forEach((card, i) => card.addEventListener("click", (e) => {
    if (Math.round(alvoDaRolagem()) === i + 1) return;
    e.preventDefault();
    irPara(i + 1);
  }));
  /* A lista leva a roda até a peça (sem JS, são links para o site) */
  links.forEach((link, i) => link.addEventListener("click", (e) => {
    e.preventDefault();
    irPara(i + 1);
  }));
}
export function iniciarRodas(lenis) {
  document.querySelectorAll("[data-roda]").forEach((el) => iniciarRoda(el, lenis));
}
