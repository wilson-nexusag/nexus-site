// Página de links da bio (site/bio/index.html). Script próprio e leve: não carrega o motion.js do site.
// Liga o fundo Alcance (o mesmo das seções do site) e troca o tema pelo botão, com a mesma chave ("nexus-tema")
// e o mesmo círculo do site.
import { iniciarAlcance } from "./alcance.js";

const raiz = document.documentElement;
const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;

iniciarAlcance(reduzido);

const botao = document.querySelector("[data-trocar-tema]");
const rotular = () => {
  botao?.setAttribute("aria-label", raiz.dataset.tema === "claro" ? "Mudar para o tema escuro" : "Mudar para o tema claro");
};
rotular();

botao?.addEventListener("click", () => {
  const novo = raiz.dataset.tema === "claro" ? "escuro" : "claro";
  const aplicar = () => {
    raiz.dataset.tema = novo;
    try {
      localStorage.setItem("nexus-tema", novo);
    } catch {}
    document.querySelector("meta[name=theme-color]")?.setAttribute("content", novo === "claro" ? "#f3eee4" : "#181817");
    rotular();
    // O fundo Alcance relê as cores do tema com este aviso
    window.dispatchEvent(new CustomEvent("nexus:tema", { detail: novo }));
  };
  const r = botao.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  raiz.style.setProperty("--vt-x", `${x}px`);
  raiz.style.setProperty("--vt-y", `${y}px`);
  raiz.style.setProperty("--vt-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
  if (document.startViewTransition && !reduzido) document.startViewTransition(aplicar);
  else aplicar();
});
