/* Etapas ("Como trabalhamos", página Serviços): a rolagem monta o símbolo da Nexus.
   O trilho fica alto e o palco preso na tela (sticky). O progresso t vai de 0 a N (uma unidade por etapa):
   - nas quatro primeiras, o ponto da etapa acende e a conexão corre até o próximo ponto, com um sinal na ponta;
   - na última, o ciclo está fechado: o X central gira para o lugar e sinais passam a circular pelas conexões.
   Só mexe em atributos do SVG e em classes; nada de layout por quadro. Sem JS, o símbolo já vem pronto. */

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const TRECHO = .8; // fração da etapa que a conexão leva para chegar ao próximo ponto

function iniciar(trilho, lenis, reduzido) {
  const etapas = [...trilho.querySelectorAll(".et-etapa")];
  const trechos = [...trilho.querySelectorAll(".et-trecho")];
  const pontos = [...trilho.querySelectorAll(".et-ponto")];
  const nos = [...trilho.querySelectorAll(".et-no")];
  const sinal = trilho.querySelector(".et-sinal");
  const svg = trilho.querySelector(".et-simbolo");
  const N = etapas.length;
  if (!N || trechos.length < 4) return;
  const comprimentos = trechos.map((p) => p.getTotalLength());

  trilho.style.setProperty("--etapas", String(N));
  trilho.classList.add("pronta");
  lenis?.resize();
  svg?.pauseAnimations?.();

  /* Posição do trilho na página: medida só quando o tamanho muda */
  let topo = 0, curso = 1;
  const medir = () => {
    topo = trilho.getBoundingClientRect().top + window.scrollY;
    curso = Math.max(trilho.offsetHeight - window.innerHeight, 1);
  };

  let ativa = -1, completo = null, visivel = false;
  const ultimo = new Map(); // evita reescrever o mesmo valor no DOM
  const definir = (el, chave, valor, aplicar) => {
    const k = el;
    const m = ultimo.get(k) || {};
    if (m[chave] === valor) return;
    m[chave] = valor;
    ultimo.set(k, m);
    aplicar(valor);
  };

  const pintar = () => {
    const t = clamp((window.scrollY - topo) / curso, 0, 1) * N;
    const k = Math.min(N - 1, Math.floor(t));
    if (k !== ativa) {
      ativa = k;
      etapas.forEach((e, i) => {
        e.classList.toggle("ativa", i === k);
        e.classList.toggle("feita", i < k);
      });
      trilho.style.setProperty("--cor-ativa", etapas[k].style.getPropertyValue("--cor") || "var(--destaque)");
      pontos.forEach((p, i) => p.classList.toggle("atual", i === k));
    }
    // conexões: a da etapa i corre do ponto i até o i+1
    for (let i = 0; i < trechos.length; i++) {
      const l = clamp((t - i) / TRECHO, 0, 1);
      definir(trechos[i], "d", l.toFixed(4), (v) => { trechos[i].style.strokeDashoffset = String(1 - Number(v)); });
      nos[i] && definir(nos[i], "a", l >= .5, (v) => nos[i].classList.toggle("aceso", v));
    }
    pontos.forEach((p, i) => definir(p, "a", t >= i, (v) => p.classList.toggle("aceso", v)));
    // o sinal na ponta da linha
    const i = Math.floor(t);
    const l = clamp((t - i) / TRECHO, 0, 1);
    if (i < trechos.length && l > 0 && l < 1) {
      const pt = trechos[i].getPointAtLength(l * comprimentos[i]);
      sinal.setAttribute("cx", pt.x.toFixed(2));
      sinal.setAttribute("cy", pt.y.toFixed(2));
      sinal.classList.add("visivel");
    } else sinal.classList.remove("visivel");
    // a última etapa: o X entra girando e o ciclo passa a correr sozinho
    const final = clamp((t - trechos.length) / .6, 0, 1);
    definir(trilho, "f", final.toFixed(3), (v) => trilho.style.setProperty("--final", v));
    const pronto = t >= trechos.length + .55;
    if (pronto !== completo) {
      completo = pronto;
      trilho.classList.toggle("completo", pronto);
      tocar();
    }
  };
  const tocar = () => {
    if (!svg?.pauseAnimations || reduzido) return;
    if (completo && visivel) svg.unpauseAnimations();
    else svg.pauseAnimations();
  };

  let quadro = 0;
  const pedir = () => { if (!quadro) quadro = requestAnimationFrame(() => { quadro = 0; pintar(); }); };
  window.addEventListener("scroll", pedir, { passive: true });
  new ResizeObserver(() => { medir(); pedir(); }).observe(document.body);
  new IntersectionObserver(([en]) => { visivel = en.isIntersecting; tocar(); }).observe(trilho);

  /* Clicar numa etapa leva a página até ela */
  etapas.forEach((e, i) => e.querySelector("button")?.addEventListener("click", () => {
    const y = topo + (i + .9) / N * curso;
    if (lenis && !reduzido) lenis.scrollTo(y, { duration: 1.2 });
    else window.scrollTo({ top: y, behavior: reduzido ? "auto" : "smooth" });
  }));

  medir();
  pintar();
}

export function iniciarEtapas(lenis, reduzido) {
  document.querySelectorAll("[data-etapas]").forEach((t) => {
    try { iniciar(t, lenis, reduzido); }
    catch (e) { console.error("Etapas:", e); }
  });
}
