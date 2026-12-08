// Contato: o resumo ao lado do formulário ([data-espelho="<name do campo>"]) se preenche enquanto a pessoa digita.
// Sem JS, o resumo mostra só os textos de exemplo.
export function iniciarEspelho() {
  const espelhos = [...document.querySelectorAll("[data-espelho]")];
  if (!espelhos.length) return;
  const form = espelhos[0].closest("section")?.querySelector("[data-formulario]") ?? document.querySelector("[data-formulario]");
  if (!form) return;

  const atualizar = () => {
    const dados = new FormData(form);
    for (const el of espelhos) {
      const valor = dados.getAll(el.dataset.espelho).map((v) => String(v).trim()).filter(Boolean).join(", ");
      const texto = valor || el.dataset.vazio || "";
      if (el.textContent !== texto) el.textContent = texto;
      el.classList.toggle("vazio", !valor);
    }
  };

  form.addEventListener("input", atualizar);
  form.addEventListener("change", atualizar);
  // reset limpa os campos só depois do evento
  form.addEventListener("reset", () => setTimeout(atualizar));
  // o navegador pode restaurar valores ao voltar para a página
  window.addEventListener("pageshow", atualizar);
  atualizar();
}
