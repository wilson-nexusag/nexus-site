/* Pilha no celular: cada cartão gruda abaixo da barra; se for mais alto que a tela, gruda com o rodapé no fim dela */
function ajustarPilha() {
  const kits = document.querySelectorAll(".kit[data-c-identidade-visual]");
  if (!kits.length) return;
  const medir = () => {
    const celular = window.matchMedia("(max-width: 900px)").matches;
    const alto = window.innerHeight;
    kits.forEach((k) => {
      if (!celular) { k.style.removeProperty("--kit-topo"); return; }
      k.style.setProperty("--kit-topo", `${Math.min(80, alto - k.offsetHeight - 16)}px`);
    });
  };
  medir();
  window.addEventListener("resize", medir);
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(medir);
    kits.forEach((k) => ro.observe(k));
  }
}

export function iniciarIdentidade(lenis) {
  ajustarPilha();
  const caixa = document.querySelector("[data-kit-caixa]");
  if (!caixa || typeof caixa.showModal !== "function") return;
  const imagem = caixa.querySelector("[data-kit-imagem]");
  const nome = caixa.querySelector("[data-kit-nome]");
  document.querySelectorAll("[data-prancha]").forEach((b) => b.addEventListener("click", () => {
    imagem.src = b.dataset.prancha || "";
    imagem.alt = `Prancha de identidade visual de ${b.dataset.nome}`;
    nome.textContent = b.dataset.nome || "";
    caixa.showModal();
    lenis?.stop();
  }));
  caixa.querySelector("[data-kit-fechar]")?.addEventListener("click", () => caixa.close());
  caixa.addEventListener("click", (e) => {
    if (e.target === caixa) caixa.close();
  });
  caixa.addEventListener("close", () => lenis?.start());
}
