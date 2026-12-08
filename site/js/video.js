/* Vídeo do YouTube com capa e controles próprios.
   O player só carrega ao clicar (página mais leve e sem cookies antes do play). Ele roda sem os controles do YouTube
   e fica atrás de uma camada que recebe os cliques, então o YouTube nunca vê o mouse e não mostra título, canal nem
   "Mais vídeos". Pausado ou no fim, a camada cobre o vídeo; o único controle é play e pausa.
   Antes de carregar, pede o consentimento para os vídeos do YouTube (js/cookies.js), se ainda não houver.
   Sem JS, a capa continua sendo um link para o vídeo no YouTube. */

import { exigir } from "./cookies.js";

let apiPronta = null;
function carregarApi() {
  if (apiPronta) return apiPronta;
  apiPronta = new Promise((resolve) => {
    if (window.YT && window.YT.Player) return resolve(window.YT);
    const anterior = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof anterior === "function") anterior();
      resolve(window.YT);
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    s.async = true;
    document.head.appendChild(s);
  });
  return apiPronta;
}

const ICONE_PLAY = '<path d="M8 5.6c0-.8.9-1.3 1.6-.9l9.2 5.6c.7.4.7 1.4 0 1.8l-9.2 5.6c-.7.4-1.6-.1-1.6-.9z" fill="currentColor" data-c-pagina-sobre/>';
const ICONE_PAUSA = '<rect x="6.5" y="5" width="4" height="14" rx="1.4" fill="currentColor" data-c-pagina-sobre/><rect x="13.5" y="5" width="4" height="14" rx="1.4" fill="currentColor" data-c-pagina-sobre/>';

export function iniciarVideos() {
  document.querySelectorAll("[data-video]").forEach((caixa) => {
    const capa = caixa.querySelector(".video-capa");
    if (!capa) return;
    const id = caixa.dataset.video;
    let player = null;
    let iniciado = false;
    let esperando = false;

    // Camada de controle: fica sobre o iframe e recebe todo clique e toque
    const controle = document.createElement("button");
    controle.type = "button";
    controle.className = "video-controle";
    controle.setAttribute("aria-label", "Pausar vídeo");
    controle.setAttribute("data-c-pagina-sobre", "");
    controle.innerHTML = `<span class="video-play" aria-hidden="true" data-c-pagina-sobre><svg viewBox="0 0 24 24" width="24" height="24" data-c-pagina-sobre>${ICONE_PAUSA}</svg></span>`;
    const icone = controle.querySelector("svg");

    const marcar = (tocando) => {
      caixa.classList.toggle("tocando", tocando);
      caixa.classList.toggle("pausado", !tocando && iniciado);
      icone.innerHTML = tocando ? ICONE_PAUSA : ICONE_PLAY;
      controle.setAttribute("aria-label", tocando ? "Pausar vídeo" : "Continuar vídeo");
    };

    controle.addEventListener("click", () => {
      if (!player) return;
      const estado = player.getPlayerState();
      if (estado === 1 || estado === 3) player.pauseVideo();
      else player.playVideo();
    });

    capa.addEventListener("click", async (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      if (player) { player.playVideo(); return; }
      if (esperando) return;
      esperando = true;
      await exigir("midia", caixa);
      caixa.classList.add("carregando");

      const alvo = document.createElement("div");
      alvo.className = "video-player";
      alvo.setAttribute("data-c-pagina-sobre", "");
      const vaga = document.createElement("div");
      alvo.appendChild(vaga);
      caixa.prepend(alvo);
      caixa.appendChild(controle);

      const YT = await carregarApi();
      player = new YT.Player(vaga, {
        host: "https://www.youtube-nocookie.com",
        videoId: id,
        playerVars: {
          autoplay: 1, controls: 0, disablekb: 1, fs: 0, rel: 0, iv_load_policy: 3,
          modestbranding: 1, playsinline: 1, cc_load_policy: 0, origin: location.origin,
        },
        events: {
          onReady: (ev) => {
            const iframe = ev.target.getIframe();
            iframe.setAttribute("data-c-pagina-sobre", "");
            iframe.setAttribute("tabindex", "-1");
            iframe.title = "Vídeo institucional da Nexus";
            // Legenda automática desligada (o YouTube às vezes liga pela preferência do visitante)
            try { ev.target.unloadModule("captions"); ev.target.unloadModule("cc"); } catch {}
            ev.target.playVideo();
          },
          onStateChange: (ev) => {
            const S = YT.PlayerState;
            if (ev.data === S.PLAYING) {
              iniciado = true;
              caixa.classList.remove("carregando", "fim");
              marcar(true);
            } else if (ev.data === S.PAUSED) {
              marcar(false);
            } else if (ev.data === S.ENDED) {
              // No fim, volta para a capa (esconde a grade de vídeos sugeridos do YouTube)
              iniciado = false;
              caixa.classList.add("fim");
              marcar(false);
              player.seekTo(0, true);
              player.pauseVideo();
            }
          },
        },
      });
      controle.focus({ preventScroll: true });
    });
  });
}
