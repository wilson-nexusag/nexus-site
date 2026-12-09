// Serviços, seção "Softwares e chatbots": a conversa de exemplo no celular se escreve sozinha, em loop.
// O robô "digita" (pontos do símbolo e antena piscando), mexe a boca quando a mensagem chega e olha para quem fala.
// Cada mensagem com data-etapa acende a nota e o nó do anel da mesma etapa. Só roda com a seção na tela.
// Sem JS ou com "reduzir movimento", a conversa fica inteira e as notas acesas (o HTML já vem assim).
// Cada resposta do robô toca o "ploc" do chat (js/chatbot.js); o botão de alto-falante no canto da arte silencia.
// Estilo em css/chatbot-vendas.css.

import { tocarAvisoMensagem } from "./chatbot.js";

const RITMO = 0.7; // multiplica as esperas da conversa: menor é mais rápido
const CHAVE_MUDO = "nexus-som-demo";
let mudo = false;
try { mudo = sessionStorage.getItem(CHAVE_MUDO) === "1"; } catch { /* sem armazenamento */ }

export function iniciarChatbotVendas(reduzido) {
  /* "Conversar com o nosso": abre o chat da Nexus (js/chatbot.js). Sem o chat, o botão fica escondido. */
  const testar = document.querySelector("[data-cv-testar]");
  const lancador = document.querySelector(".cb-lancador");
  if (testar && lancador) {
    testar.hidden = false;
    testar.addEventListener("click", () => {
      if (lancador.getAttribute("aria-expanded") !== "true") lancador.click();
    });
  }

  if (reduzido || !("IntersectionObserver" in window)) return;
  document.querySelectorAll("[data-chatbot-vendas]").forEach(montar);
}

function montar(arte) {
  /* Botão de som: só aparece quando a conversa anima (sem animação, não há som). A escolha vale para a aba. */
  const som = arte.querySelector("[data-cv-som]");
  const mostrarSom = () => {
    som.setAttribute("aria-pressed", String(!mudo));
    som.querySelector("[data-cv-som-rotulo]").textContent = mudo ? "Ativar som" : "Desligar som";
  };
  if (som) {
    som.hidden = false;
    mostrarSom();
    som.addEventListener("click", () => {
      mudo = !mudo;
      try { sessionStorage.setItem(CHAVE_MUDO, mudo ? "1" : "0"); } catch { /* sem armazenamento */ }
      mostrarSom();
    });
  }
  // Não toca com o chat da Nexus aberto, para os dois sons não se misturarem
  const tocar = () => {
    if (mudo || document.querySelector(".cb-lancador")?.getAttribute("aria-expanded") === "true") return;
    tocarAvisoMensagem();
  };

  const palco = arte.querySelector(".cv-palco");
  const conversa = arte.querySelector(".cv-conversa");
  const digitando = conversa.querySelector(".cv-digitando");
  const estado = arte.querySelector(".cv-estado");
  const msgs = [...conversa.querySelectorAll(".cv-msg:not(.cv-digitando)")];
  const acesas = () => arte.querySelectorAll("[data-nota], [data-no]");

  /* Pausa fora da tela: cada espera só termina com a seção visível */
  let visivel = false;
  let retomar = null;
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (visivel && retomar) { const r = retomar; retomar = null; r(); }
  }, { threshold: 0.2 }).observe(arte);
  const aguardarTela = () => (visivel ? Promise.resolve() : new Promise((r) => (retomar = r)));
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms)).then(aguardarTela);
  const ritmo = (ms) => esperar(ms * RITMO); // esperas entre as mensagens, aceleradas

  let tempoFala = 0;
  function falar(ms) {
    palco.classList.add("cv-falando");
    clearTimeout(tempoFala);
    tempoFala = setTimeout(() => palco.classList.remove("cv-falando"), ms);
  }
  function pensar(sim) {
    digitando.classList.toggle("cv-ativo", sim);
    palco.classList.toggle("cv-pensando", sim);
    estado.textContent = sim ? "digitando..." : "online agora";
  }
  function acender(etapa) {
    arte.querySelectorAll(`[data-nota="${etapa}"], [data-no="${etapa}"]`).forEach((el) => el.classList.add("cv-acesa"));
  }
  function zerar() {
    arte.classList.add("cv-sem-transicao");
    msgs.forEach((m) => m.classList.add("cv-oculta"));
    arte.querySelectorAll(".cv-tocada").forEach((el) => el.classList.remove("cv-tocada"));
    acesas().forEach((el) => el.classList.remove("cv-acesa"));
    conversa.classList.remove("cv-saindo");
    palco.removeAttribute("data-olhar");
    void arte.offsetWidth; // aplica o estado zerado sem animar
    arte.classList.remove("cv-sem-transicao");
  }

  arte.classList.add("cv-animando");
  zerar();

  (async function rodar() {
    await aguardarTela();
    for (;;) {
      await ritmo(600);
      for (const [i, m] of msgs.entries()) {
        const texto = m.textContent.trim();
        if (m.classList.contains("cv-bot")) {
          palco.dataset.olhar = "bot";
          pensar(true);
          await ritmo(850 + Math.min(1100, texto.length * 14));
          pensar(false);
          m.classList.remove("cv-oculta");
          tocar();
          falar(RITMO * Math.min(2200, 500 + texto.length * 28));
          await ritmo(1300 + Math.min(1400, texto.length * 16));
        } else if (m.classList.contains("cv-cliente")) {
          const escolha = msgs[i - 1]?.querySelector("[data-escolha]");
          await ritmo(escolha ? 500 : 900);
          if (escolha) { escolha.classList.add("cv-tocada"); await ritmo(450); }
          palco.dataset.olhar = "cliente";
          m.classList.remove("cv-oculta");
          await ritmo(700);
        } else {
          m.classList.remove("cv-oculta");
          await ritmo(500);
        }
        if (m.dataset.etapa) acender(m.dataset.etapa);
      }
      palco.removeAttribute("data-olhar");
      await esperar(3500);
      conversa.classList.add("cv-saindo");
      await esperar(700);
      zerar();
    }
  })();
}
