/* Modal do diagnóstico gratuito: os botões com [data-abrir-diagnostico] (cabeçalho, rodapé, chamadas) abrem
   o formulário num <dialog> em vez de ir para /contato. O formulário do modal é o mesmo da página Contato, no modo
   WhatsApp: ao enviar, abre a conversa com a Nexus com nome, empresa e serviços já escritos (site/js/formulario.js).
   Sem JS, os botões continuam levando para /contato. Estilos em site/css/diagnostico.css e formulario.css.
   O formulário aqui é uma cópia do HTML da página Contato: ao mudar um, mude o outro. */
import { iniciarFormulario } from "./formulario.js";

const WHATSAPP = "556192985392";
const ENDPOINT = "https://formspree.io/f/xrpkbwpp";
const SERVICOS = [
  "Tráfego pago", "Identidade visual", "Criação de sites", "Criativos",
  "Gestão de redes sociais", "Marketing digital", "Softwares e chatbots", "Pacote completo"
];

const ICONE_WHATSAPP = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.2 19.8l1.1-3.9A8.3 8.3 0 1 1 8.4 19l-4.2.8Z"></path><path d="M9.2 8.4c.3-.5.8-.5 1-.1l.7 1.6c.1.3 0 .6-.2.8l-.5.5c.6 1.2 1.5 2.1 2.7 2.7l.5-.5c.2-.2.5-.3.8-.2l1.6.7c.4.2.4.7-.1 1-.9.7-2.2.8-3.4.2a8 8 0 0 1-3.6-3.6c-.6-1.2-.5-2.5.2-3.4Z"></path></svg>`;
const SETA = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path></svg>`;

const f = "data-c-formulario";
const d = "data-c-diagnostico";
const s = "data-c-simbolo";

const html = () => `
<dialog class="diagnostico" aria-labelledby="diagnostico-titulo" data-lenis-prevent ${d}>
  <div class="caixa" ${d}>
    <button type="button" class="fechar" aria-label="Fechar" data-fechar-diagnostico ${d}>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" ${d}><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"></path></svg>
    </button>
    <div class="cabeca" ${d}>
      <h2 id="diagnostico-titulo" class="titulo-md" ${d}>Peça o seu <em class="destaque">diagnóstico gratuito.</em></h2>
      <p class="suave" ${d}>Conte do que você precisa. A conversa continua no WhatsApp, com a sua mensagem já escrita.</p>
    </div>
    <form class="formulario" method="post" action="${ENDPOINT}" data-formulario data-endpoint="${ENDPOINT}" data-whatsapp="${WHATSAPP}" ${f}>
      <div class="campo" ${f}>
        <label for="fmodal-nome" ${f}>Nome</label>
        <input id="fmodal-nome" name="nome" type="text" autocomplete="name" placeholder="Seu nome completo" required ${f}>
      </div>
      <div class="campo" ${f}>
        <label for="fmodal-whats" ${f}>WhatsApp</label>
        <input id="fmodal-whats" name="whatsapp" type="tel" autocomplete="tel" inputmode="tel" placeholder="(DDD) 99999-9999" required minlength="14" data-mascara-tel ${f}>
      </div>
      <div class="campo" ${f}>
        <label for="fmodal-empresa" ${f}>Empresa ou projeto</label>
        <input id="fmodal-empresa" name="empresa_projeto" type="text" autocomplete="organization" placeholder="Nome da sua empresa" required ${f}>
      </div>
      <fieldset ${f}>
        <legend ${f}>Do que você precisa?</legend>
        <div class="opcoes" ${f}>${SERVICOS.map((n) => `
          <label class="opcao" ${f}>
            <input type="checkbox" name="servicos" value="${n}" ${f}>
            <span class="marca" aria-hidden="true" ${f}></span>
            <span ${f}>${n}</span>
          </label>`).join("")}
        </div>
      </fieldset>
      <button type="submit" class="botao botao-whatsapp enviar" ${f}>${ICONE_WHATSAPP} Quero meu diagnóstico gratuito</button>
      <p class="aviso" role="status" aria-live="polite" data-aviso ${f}></p>
      <div class="sucesso" hidden data-sucesso ${f}>
        <div class="sucesso-simbolo" aria-hidden="true" ${f}>
          <span class="onda" ${f}></span>
          <span class="onda" ${f}></span>
          <svg class="simbolo animado" viewBox="-100 -100 200 200" ${s}>
            <g class="aneis" fill="none" style="stroke: var(--simbolo-traco)" stroke-opacity=".28" stroke-width="2.4" ${s}>
              <circle r="60" ${s}></circle>
              <circle r="90" ${s}></circle>
            </g>
            <mask id="mdiagnostico" maskUnits="userSpaceOnUse" x="-100" y="-100" width="200" height="200" ${s}>
              <rect x="-100" y="-100" width="200" height="200" fill="#fff" ${s}></rect>
              <circle r="7" fill="#000" ${s}></circle>
            </mask>
            <path class="conexoes" pathLength="1" d="M-43.8 -43.8L0 -84M43.8 -43.8L0 -84M43.8 -43.8L62 0M43.8 43.8L62 0M43.8 43.8L0 72M-43.8 43.8L0 72M-43.8 43.8L-46 0M-43.8 -43.8L-46 0" fill="none" style="stroke: var(--simbolo-traco)" stroke-width="3.6" stroke-linecap="round" stroke-opacity=".85" ${s}></path>
            <g class="nos" style="fill: var(--simbolo-traco)" ${s}>
              <circle cx="-43.8" cy="-43.8" r="6" ${s}></circle><circle cx="43.8" cy="-43.8" r="6" ${s}></circle>
              <circle cx="43.8" cy="43.8" r="6" ${s}></circle><circle cx="-43.8" cy="43.8" r="6" ${s}></circle>
            </g>
            <g mask="url(#mdiagnostico)" ${s}>
              <g class="x" transform="rotate(45)" ${s}>
                <path d="M0 -62C0 -4.34 4.34 0 62 0C4.34 0 0 4.34 0 62C0 4.34 -4.34 0 -62 0C-4.34 0 0 -4.34 0 -62Z" style="fill: var(--simbolo-traco); stroke: var(--simbolo-traco)" stroke-width="8" stroke-linejoin="round" ${s}></path>
              </g>
            </g>
            <circle class="ponto" cx="0" cy="-84" r="12" style="--d:0; fill: var(--ponto-topo)" ${s}></circle>
            <circle class="ponto" cx="62" cy="0" r="12" style="--d:1; fill: var(--laranja)" ${s}></circle>
            <circle class="ponto" cx="0" cy="72" r="12" style="--d:2; fill: var(--ponto-base)" ${s}></circle>
            <circle class="ponto" cx="-46" cy="0" r="12" style="--d:3; fill: var(--ponto-esq)" ${s}></circle>
          </svg>
        </div>
        <p class="sucesso-titulo" tabindex="-1" ${f}>Conversa <em class="destaque" ${f}>aberta</em> no WhatsApp!</p>
        <p class="sucesso-texto" ${f}>A sua mensagem já está escrita por lá. É só enviar que a nossa equipe responde em breve.</p>
        <button type="button" class="link-seta sucesso-outra" data-enviar-outra ${f}>Preencher de novo ${SETA}</button>
      </div>
    </form>
  </div>
</dialog>`;

export function iniciarDiagnostico(lenis, reduzido) {
  if (!document.querySelector("[data-abrir-diagnostico]")) return;
  let dialogo = null;
  let fechando = false;

  const montar = () => {
    document.body.insertAdjacentHTML("beforeend", html());
    dialogo = document.body.lastElementChild;
    const form = dialogo.querySelector("[data-formulario]");
    iniciarFormulario(form, lenis, reduzido);
    dialogo.querySelector("[data-fechar-diagnostico]").addEventListener("click", fechar);
    // clique fora da caixa (no fundo escurecido) fecha
    dialogo.addEventListener("click", (e) => { if (e.target === dialogo) fechar(); });
    // Esc: fecha com a mesma animação
    dialogo.addEventListener("cancel", (e) => { e.preventDefault(); fechar(); });
  };

  const abrir = () => {
    if (!dialogo) montar();
    if (dialogo.open) return;
    // fecha o menu do celular, se estiver aberto
    const botaoMenu = document.querySelector('[data-abrir-menu][aria-expanded="true"]');
    if (botaoMenu && document.getElementById("menu-principal")?.classList.contains("aberto")) botaoMenu.click();
    // depois de um envio, o modal abre de novo com o formulário vazio
    dialogo.querySelector("[data-formulario]").dispatchEvent(new Event("recomecar"));
    lenis?.stop();
    document.documentElement.style.overflow = "hidden"; // página parada atrás do modal
    dialogo.classList.remove("fechando");
    dialogo.showModal();
    dialogo.querySelector(".caixa").scrollTop = 0;
  };

  function fechar() {
    if (!dialogo?.open || fechando) return;
    const terminar = () => {
      fechando = false;
      dialogo.classList.remove("fechando");
      dialogo.close();
      document.documentElement.style.overflow = "";
      lenis?.start();
    };
    if (reduzido) return terminar();
    fechando = true;
    dialogo.classList.add("fechando");
    setTimeout(terminar, 260);
  }

  // Captura: roda antes da troca de página (transicao.js), que ignora cliques já tratados
  document.addEventListener("click", (e) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const gatilho = e.target instanceof Element ? e.target.closest("[data-abrir-diagnostico]") : null;
    if (!gatilho) return;
    e.preventDefault();
    abrir();
  }, true);
}
