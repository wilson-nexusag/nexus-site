export function iniciarIdentidade(lenis) {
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
