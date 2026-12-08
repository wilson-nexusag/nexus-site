/* Seção Instagram da Início: o Shorts roda mudo e em loop na tela do celular (iframe com loading="lazy",
   então só carrega perto da tela). Tudo pela API de mensagens do YouTube (enablejsapi=1), sem carregar o script da API:
   - a capa cobre a tela até o vídeo estar tocando há alguns segundos, porque ao começar o player mostra
     nome do canal e controles por cima do vídeo (o recorte no CSS esconde o resto);
   - o botão abaixo do aparelho liga e desliga o som.
   Sem JS, não há capa nem botão e o vídeo roda mudo. */

const ORIGENS = ["https://www.youtube-nocookie.com", "https://www.youtube.com"];
const ESPERA_CONTROLES = 3200; // tempo que o player leva para esconder os próprios controles depois do play

export function iniciarInstagram() {
  document.querySelectorAll("[data-som]").forEach((botao) => {
    const iframe = document.getElementById(botao.getAttribute("aria-controls"));
    if (!iframe) return;
    const tela = iframe.closest(".celular-tela");
    const rotulo = botao.querySelector("[data-som-rotulo]");
    const enviar = (dados) => iframe.contentWindow?.postMessage(JSON.stringify(dados), "*");
    const comando = (func, args = []) => enviar({ event: "command", func, args });

    /* Estado do player: pede para o YouTube avisar (event "listening") até ele responder */
    let respondeu = false;
    let revelado = false;
    const revelar = () => {
      if (revelado) return;
      revelado = true;
      setTimeout(() => tela?.classList.add("pronto"), ESPERA_CONTROLES);
    };
    window.addEventListener("message", (e) => {
      if (e.source !== iframe.contentWindow || !ORIGENS.includes(e.origin)) return;
      let dados;
      try { dados = typeof e.data === "string" ? JSON.parse(e.data) : e.data; } catch { return; }
      respondeu = true;
      if (dados?.info?.playerState === 1) revelar(); // 1 = tocando
    });
    iframe.addEventListener("load", () => {
      let tentativas = 0;
      const chamar = setInterval(() => {
        if (respondeu || ++tentativas > 40) {
          clearInterval(chamar);
          // Sem resposta do player: tira a capa mesmo assim, para o vídeo não ficar escondido
          if (!respondeu) tela?.classList.add("pronto");
          return;
        }
        enviar({ event: "listening", id: iframe.id });
      }, 250);
    });

    /* Som */
    botao.hidden = false;
    botao.addEventListener("click", () => {
      const ligar = botao.getAttribute("aria-pressed") !== "true";
      if (ligar) {
        comando("unMute");
        comando("setVolume", [100]);
        comando("playVideo");
      } else {
        comando("mute");
      }
      botao.setAttribute("aria-pressed", String(ligar));
      if (rotulo) rotulo.textContent = ligar ? "Desligar som" : "Ativar som";
    });
  });
}
