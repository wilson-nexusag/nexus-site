// Gráficos da seção Impacto: ao entrar na tela, o bloco ganha .ativo (barras, anel e linha animam por CSS)
// e os números [data-contar] contam do zero até o valor. Com movimento reduzido, tudo fica pronto de cara.
export function iniciarNumeros(reduzido) {
  const blocos = document.querySelectorAll("[data-grafico]");
  if (!blocos.length) return;
  // Vidro dos cartões: o reflexo segue o mouse (--mx/--my, lidos em impacto.css)
  blocos.forEach((b) => b.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    const r = b.getBoundingClientRect();
    b.style.setProperty("--mx", `${e.clientX - r.left}px`);
    b.style.setProperty("--my", `${e.clientY - r.top}px`);
  }));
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
  const ativar = (bloco) => {
    bloco.classList.add("ativo");
    if (!reduzido) bloco.querySelectorAll("[data-contar]").forEach(contar);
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
}
