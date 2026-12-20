// Interações e animações do site. Tudo progressivo: sem JS, o conteúdo aparece normalmente.
import Lenis from './vendor/lenis.mjs';
import { iniciarLuz } from "./luz.js";
import { iniciarSimboloVivo } from "./simbolo-vivo.js";
import { iniciarLinhaDoTempo } from "./linha-do-tempo.js";
import { iniciarAnel } from "./anel.js";
import { iniciarRodas } from "./roda.js";
import { iniciarNumeros } from "./numeros.js";
import { iniciarCarrosselCriativos } from "./carrossel.js";
import { iniciarTunel } from "./tunel.js";
import { iniciarIdentidade } from "./identidade.js";
import { iniciarHelices } from "./helice.js";
import { iniciarEtapas } from "./etapas.js";
import { iniciarAlcance } from "./alcance.js";
import { iniciarPercurso } from "./percurso.js";
import { iniciarVideos } from "./video.js";
import { iniciarInstagram } from "./instagram.js";
import { iniciarLogoOnda } from "./logo-onda.js";
import { iniciarEspelho } from "./espelho.js";
import { iniciarChatbot } from "./chatbot.js";
import { iniciarChatbotVendas } from "./chatbot-vendas.js";
import { iniciarTransicao } from "./transicao.js";
import { iniciarReligar } from "./religar.js";
import { iniciarCookies } from "./cookies.js";
const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const podeHover = window.matchMedia("(hover: hover) and (min-width: 901px)").matches;
/* Ano atual no rodapé (o HTML traz um ano fixo, caso o JS não rode) */
document.querySelectorAll("[data-ano]").forEach((el) => {
  el.textContent = String(new Date().getFullYear());
});
/* Rolagem suave com inércia */
let lenis = null;
if (!reduzido) {
  lenis = new Lenis({
    lerp: .085,
    wheelMultiplier: .95,
    anchors: { offset: -90 }
  });
  const raf = (t) => {
    lenis.raf(t);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}
/* Aviso de cookies e consentimento: libera o conteúdo de terceiros só com o sim do visitante */
iniciarCookies();
/* Troca de página: a cortina "Maré" sobe na chegada e cobre a tela na saída. Vem antes de tudo: as animações
   da chegada começam já, e o resto abaixo entra aos poucos sem segurar a cortina. */
const chegada = iniciarTransicao(lenis, reduzido);

/* Cada parte entra num passo próprio, devolvendo a vez ao navegador entre um e outro: assim nenhum trecho
   trava a tela por muito tempo (a cortina da troca de página e a tela de carregamento seguem lisas). */
const passo = () => (globalThis.scheduler?.yield ? globalThis.scheduler.yield() : new Promise((ok) => setTimeout(ok, 0)));
const quadro = () => new Promise((ok) => requestAnimationFrame(() => ok()));
// com a chegada no ar, espera ela ser desenhada uma vez antes de começar o trabalho pesado
if (chegada) { await quadro(); await quadro(); }
const partes = [
  /* Capa da Início: símbolo vivo e anel de modelos em volta do logotipo */
  () => iniciarSimboloVivo(),
  () => iniciarAnel(reduzido),
  /* Roda de modelos: presa na tela, girada pela rolagem */
  () => iniciarRodas(lenis),
  /* Carrossel de criativos da Início */
  () => iniciarCarrosselCriativos(lenis, reduzido, podeHover),
  /* Início: processo como linha do tempo */
  () => iniciarLinhaDoTempo(),
  /* Projetos: túnel 3D de criativos e kits de identidade visual */
  () => iniciarTunel(lenis, reduzido),
  () => iniciarIdentidade(lenis),
  /* Serviços: hélice 3D de criativos do Instagram, girada pela rolagem */
  () => iniciarHelices(lenis, reduzido, podeHover),
  /* Serviços: "Como trabalhamos" monta o símbolo da Nexus com a rolagem */
  () => iniciarEtapas(lenis, reduzido),
  /* Sobre: "Como trabalhamos" abre as etapas uma a uma, com um sinal correndo pela linha */
  () => iniciarPercurso(reduzido),
  /* Sobre: vídeo institucional, o player do YouTube só entra ao clicar na capa */
  () => iniciarVideos(),
  /* Início: Shorts no celular da seção Instagram, com botão de som */
  () => iniciarInstagram(),
  /* Logotipo da barra: uma ondinha corre pelas letras por onde o mouse passa */
  () => iniciarLogoOnda(reduzido),
  /* Fundo de alcance das seções de conteúdo */
  () => iniciarAlcance(reduzido),
  /* Sobre: gráficos e números que contam ao entrar na tela */
  () => iniciarNumeros(reduzido),
  /* Chat da Nexus: tira dúvidas e leva ao WhatsApp com um resumo pronto */
  () => iniciarChatbot(reduzido),
  /* Serviços: conversa de exemplo no celular da seção de chatbots (depois do chat, para o botão que abre o chat) */
  () => iniciarChatbotVendas(reduzido),
  /* 404: arrastar o ponto laranja solto de volta para o símbolo */
  () => iniciarReligar(reduzido)
];
for (const parte of partes) {
  await passo();
  try { parte(); } catch (erro) { console.error(erro); }
}
/* Fundos em WebGL: compilar o shader segura a GPU por um instante, então, com a troca de página no ar,
   eles só ligam depois que a cortina saiu (até lá fica o fundo em CSS, e o canvas aparece aos poucos) */
if (chegada) chegada.then(iniciarLuz);
else iniciarLuz();
await passo();
/* Revelar ao rolar: [data-revelar], títulos por palavra e o símbolo */
const alvos = document.querySelectorAll("[data-revelar], [data-palavras], [data-revelar-simbolo]");
if ("IntersectionObserver" in window && !reduzido) {
  const io = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (e.isIntersecting) {
        e.target.classList.add("visivel");
        io.unobserve(e.target);
      }
    }
  }, {
    rootMargin: "0px 0px -6% 0px",
    threshold: .1
  });
  alvos.forEach((el) => io.observe(el));
} else {
  alvos.forEach((el) => el.classList.add("visivel"));
}
/* Efeitos ligados à rolagem: escala ([data-escala]) e parallax ([data-parallax-y]) */
const escalas = [...document.querySelectorAll("[data-escala]")];
const parallax = [...document.querySelectorAll("[data-parallax-y]")];
const cabecalho = document.querySelector("[data-cabecalho]");
// Início: o logotipo da barra só aparece quando a capa (com o logotipo grande) já saiu quase toda da tela
const capaComLogo = cabecalho?.hasAttribute("data-logo-capa") ? document.querySelector(".capa") : null;
// Início no desktop: na capa só o botão de menu aparece; ele abre a barra numa cortina da esquerda para a direita
// (classes .nav-lateral e .nav-aberta, regras em cabecalho.css). Passada a capa, a barra volta ao normal.
const desktop = window.matchMedia("(min-width: 1021px)");
let limparLateral;
const semTransicao = (mudar) => {
  cabecalho.classList.add("sem-transicao");
  mudar();
  void cabecalho.offsetWidth;
  cabecalho.classList.remove("sem-transicao");
};
const usaNavLateral = () => !!capaComLogo && desktop.matches && !cabecalho.classList.contains("logo-na-barra");
const alternarNavLateral = (abrir) => {
  clearTimeout(limparLateral);
  const botao = cabecalho.querySelector("[data-abrir-menu]");
  botao?.setAttribute("aria-expanded", String(abrir));
  if (abrir) {
    if (!cabecalho.classList.contains("nav-lateral")) semTransicao(() => cabecalho.classList.add("nav-lateral"));
    cabecalho.classList.add("nav-aberta");
  } else {
    cabecalho.classList.remove("nav-aberta");
    // Depois que a cortina fecha, volta ao estado da capa (assim a barra sobe como antes quando a capa passa)
    limparLateral = setTimeout(() => {
      if (!cabecalho.classList.contains("nav-aberta")) semTransicao(() => cabecalho.classList.remove("nav-lateral"));
    }, 1000);
  }
};
const resetarNavLateral = () => {
  if (!cabecalho?.classList.contains("nav-lateral")) return;
  clearTimeout(limparLateral);
  cabecalho.classList.remove("nav-aberta", "nav-lateral");
  cabecalho.querySelector("[data-abrir-menu]")?.setAttribute("aria-expanded", "false");
};
desktop.addEventListener("change", resetarNavLateral);
// A barra fica sempre presa no topo (não some ao rolar) e troca de cores conforme o que passa por baixo dela:
// sobre uma seção invertida (.secao-clara) ou um bloco com tema próprio (data-tema="escuro"), ela ganha a
// classe "invertido" e usa as cores do outro tema (regras em base.css), para nunca sumir no fundo.
const inversores = [...document.querySelectorAll(".secao-clara, body [data-tema]")].filter((el) => !cabecalho?.contains(el));
const ajustarContraste = () => {
  if (!cabecalho) return;
  const raiz = document.documentElement.dataset.tema === "claro" ? "claro" : "escuro";
  const b = cabecalho.querySelector(".barra")?.getBoundingClientRect() ?? cabecalho.getBoundingClientRect();
  const px = window.innerWidth / 2, py = b.top + b.height / 2;
  let tema = raiz;
  // O último que cobre o meio da barra é o mais interno (blocos dentro de seções vêm depois delas no HTML)
  for (const el of inversores) {
    const r = el.getBoundingClientRect();
    if (r.top <= py && r.bottom >= py && r.left <= px && r.right >= px) {
      tema = el.dataset.tema || (raiz === "claro" ? "escuro" : "claro");
    }
  }
  cabecalho.classList.toggle("invertido", tema !== raiz);
};
window.addEventListener("nexus:tema", ajustarContraste);
window.addEventListener("resize", ajustarContraste, { passive: true });
const aoRolar = () => {
  const y = window.scrollY;
  const vh = window.innerHeight;
  cabecalho?.classList.toggle("rolou", y > 20);
  if (capaComLogo) {
    const passou = capaComLogo.getBoundingClientRect().bottom < vh * 0.35;
    if (passou && !cabecalho.classList.contains("logo-na-barra")) resetarNavLateral();
    cabecalho.classList.toggle("logo-na-barra", passou);
  }
  ajustarContraste();
  if (reduzido) return;
  for (const el of escalas) {
    const r = el.getBoundingClientRect();
    // 0 quando o topo do elemento entra pela base da tela, 1 quando chega a 15% do topo
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * .85)));
    el.style.setProperty("--progresso", p.toFixed(4));
  }
  for (const el of parallax) {
    const r = el.getBoundingClientRect();
    const centro = (r.top + r.height / 2 - vh / 2) / vh;
    el.style.setProperty("--py", `${(centro * Number(el.dataset.parallaxY || 60)).toFixed(1)}px`);
  }
};
window.addEventListener("scroll", aoRolar, { passive: true });
aoRolar();
/* Tema claro e escuro. A troca abre num círculo a partir do botão quando o navegador tem View Transitions.
Os fundos em WebGL (luz.js) ouvem o evento "nexus:tema" para trocar as cores. */
const botoesTema = document.querySelectorAll("[data-trocar-tema]");
const rotularTema = () => {
  const claro = document.documentElement.dataset.tema === "claro";
  botoesTema.forEach((b) => b.setAttribute("aria-label", claro ? "Mudar para o tema escuro" : "Mudar para o tema claro"));
};
rotularTema();
botoesTema.forEach((botao) => {
  botao.addEventListener("click", () => {
    const raiz = document.documentElement;
    const novo = raiz.dataset.tema === "claro" ? "escuro" : "claro";
    const aplicar = () => {
      raiz.dataset.tema = novo;
      try {
        localStorage.setItem("nexus-tema", novo);
      } catch {}
      document.querySelector("meta[name=theme-color]")?.setAttribute("content", novo === "claro" ? "#f3eee4" : "#181817");
      rotularTema();
      window.dispatchEvent(new CustomEvent("nexus:tema", { detail: novo }));
    };
    const r = botao.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    raiz.style.setProperty("--vt-x", `${x}px`);
    raiz.style.setProperty("--vt-y", `${y}px`);
    raiz.style.setProperty("--vt-r", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`);
    const doc = document;
    if (doc.startViewTransition && !reduzido) doc.startViewTransition(aplicar);
    else aplicar();
  });
});
/* Menu mobile */
const botaoMenu = document.querySelector("[data-abrir-menu]");
const menu = document.getElementById("menu-principal");
botaoMenu?.addEventListener("click", () => {
  if (usaNavLateral()) {
    alternarNavLateral(!cabecalho.classList.contains("nav-aberta"));
    return;
  }
  const aberto = botaoMenu.getAttribute("aria-expanded") === "true";
  botaoMenu.setAttribute("aria-expanded", String(!aberto));
  menu?.classList.toggle("aberto", !aberto);
  if (aberto) lenis?.start();
  else lenis?.stop();
  document.body.style.overflow = aberto ? "" : "hidden";
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menu?.classList.contains("aberto")) botaoMenu?.click();
  else if (e.key === "Escape" && cabecalho?.classList.contains("nav-aberta")) alternarNavLateral(false);
});
/* Botões magnéticos: acompanham levemente o cursor */
if (podeHover && !reduzido) {
  document.querySelectorAll("[data-magnetico]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * .25;
      const y = (e.clientY - r.top - r.height / 2) * .35;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}
/* Faixas arrastáveis */
document.querySelectorAll("[data-arrastar]").forEach((faixa) => {
  let inicioX = 0;
  let inicioScroll = 0;
  let movendo = false;
  let moveu = false;
  faixa.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;
    movendo = true;
    moveu = false;
    inicioX = e.clientX;
    inicioScroll = faixa.scrollLeft;
  });
  window.addEventListener("pointermove", (e) => {
    if (!movendo) return;
    const dx = e.clientX - inicioX;
    if (Math.abs(dx) > 5) {
      moveu = true;
      faixa.classList.add("arrastando");
    }
    faixa.scrollLeft = inicioScroll - dx;
  });
  window.addEventListener("pointerup", () => {
    movendo = false;
    setTimeout(() => faixa.classList.remove("arrastando"), 0);
  });
  faixa.addEventListener("click", (e) => {
    if (moveu) e.preventDefault();
  }, true);
});
/* Filtro da galeria de projetos */
document.querySelectorAll("[data-galeria]").forEach((galeria) => {
  const botoes = galeria.querySelectorAll("[data-filtro]");
  const itens = galeria.querySelectorAll("[data-categoria]");
  const vazio = galeria.querySelector("[data-vazio]");
  botoes.forEach((b) => b.addEventListener("click", () => {
    const filtro = b.dataset.filtro;
    botoes.forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    galeria.classList.toggle("filtrado", filtro !== "todos");
    let visiveis = 0;
    itens.forEach((item) => {
      const mostra = filtro === "todos" || item.dataset.categoria === filtro;
      item.hidden = !mostra;
      if (mostra) {
        visiveis++;
        item.classList.remove("visivel");
        requestAnimationFrame(() => requestAnimationFrame(() => item.classList.add("visivel")));
      }
    });
    if (vazio) vazio.hidden = visiveis > 0;
    lenis?.resize();
  }));
});
/* Máscara de telefone */
document.querySelectorAll("[data-mascara-tel]").forEach((input) => {
  input.addEventListener("input", () => {
    const d = input.value.replace(/\D/g, "").slice(0, 11);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    input.value = v;
  });
});
/* Contato: resumo ao lado do formulário, preenchido enquanto a pessoa digita (depois da máscara de telefone) */
iniciarEspelho();
/* Formulário: envio para o Formspree (data-endpoint) via fetch, sem sair da página.
   Sem JS, o action do <form> faz o POST normal para o mesmo endereço.
   Campos obrigatórios (nome, whatsapp) são validados pelo navegador antes do submit. */
document.querySelectorAll("[data-formulario]").forEach((form) => {
  const aviso = form.querySelector("[data-aviso]");
  const botao = form.querySelector('[type="submit"]');
  let enviando = false;
  const avisar = (texto) => { if (aviso) aviso.textContent = texto; };

  // Envio concluído: animação do painel [data-sucesso] (estilos em formulario.css)
  const sucesso = form.querySelector("[data-sucesso]");
  const simbolo = sucesso?.querySelector(".simbolo");
  const titulo = sucesso?.querySelector(".sucesso-titulo");
  const filhos = [...form.children].filter((el) => el !== sucesso);
  filhos.forEach((el, i) => el.style.setProperty("--i", String(i)));
  const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms));

  const mostrarSucesso = async () => {
    if (!sucesso) {
      avisar("Solicitação enviada com sucesso! Nossa equipe entrará em contato com você em breve.");
      return;
    }
    avisar("");
    // 1. os campos saem um a um
    const alturaAntes = form.offsetHeight;
    form.classList.add("enviado");
    if (!reduzido) await esperar(400 + filhos.length * 45);
    // 2. o formulário encolhe da altura dos campos até a do painel
    form.style.height = `${alturaAntes}px`;
    form.style.overflow = "hidden";
    form.classList.add("recolhido");
    sucesso.hidden = false;
    const alturaDepois = sucesso.offsetHeight;
    void form.offsetHeight;
    form.style.height = `${alturaDepois}px`;
    // 3. o painel entra e o símbolo se monta
    requestAnimationFrame(() => {
      sucesso.classList.add("visivel");
      simbolo?.classList.add("visivel");
    });
    titulo?.focus({ preventScroll: true });
    // traz o painel para a tela se o encolhimento o deixar fora de vista
    const topo = form.getBoundingClientRect().top;
    if (topo < 0 || topo > window.innerHeight * 0.5) {
      if (lenis) lenis.scrollTo(form, { offset: -140 });
      else form.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "center" });
    }
    if (!reduzido) await esperar(750);
    form.style.height = "";
    form.style.overflow = "";
    lenis?.resize();
  };

  sucesso?.querySelector("[data-enviar-outra]")?.addEventListener("click", () => {
    sucesso.classList.remove("visivel");
    simbolo?.classList.remove("visivel");
    sucesso.hidden = true;
    form.classList.remove("recolhido");
    // os campos voltam com a mesma entrada escalonada
    requestAnimationFrame(() => requestAnimationFrame(() => {
      form.classList.remove("enviado");
      lenis?.resize();
    }));
    form.querySelector("input")?.focus({ preventScroll: true });
  });

  // Validação: todos os campos são obrigatórios (nome, WhatsApp completo, empresa e pelo menos um serviço).
  // O JS assume a validação (novalidate) para mostrar as mensagens no estilo do site; sem JS vale o required do HTML.
  form.noValidate = true;
  const regras = [
    { el: form.querySelector('[name="nome"]'), msg: (v) => (v.length < 2 ? "Informe seu nome." : "") },
    {
      el: form.querySelector('[name="whatsapp"]'),
      msg: (v) => {
        const d = v.replace(/\D/g, "");
        if (!d) return "Informe seu WhatsApp com DDD.";
        return d.length < 10 ? "Número incompleto. Informe o DDD e o número." : "";
      }
    },
    { el: form.querySelector('[name="empresa_projeto"]'), msg: (v) => (v ? "" : "Informe o nome da sua empresa ou projeto.") },
    { el: form.querySelector("fieldset"), grupo: true, msg: () => (form.querySelector('[name="servicos"]:checked') ? "" : "Escolha pelo menos um serviço.") }
  ].filter((r) => r.el);
  regras.forEach((r) => {
    r.caixa = r.grupo ? r.el : r.el.closest(".campo") ?? r.el.parentElement;
    r.erro = document.createElement("p");
    r.erro.className = "erro";
    r.erro.id = `erro-${Math.random().toString(36).slice(2, 9)}`;
    r.erro.hidden = true;
    r.erro.setAttribute("data-c-formulario", "");
    r.caixa.append(r.erro);
    r.el.setAttribute("aria-describedby", r.erro.id);
  });
  let tentou = false;
  // devolve a primeira regra que falhou (ou null) e marca cada campo
  const validar = () => {
    let primeira = null;
    for (const r of regras) {
      const texto = r.msg(r.grupo ? "" : r.el.value.trim());
      r.erro.textContent = texto;
      r.erro.hidden = !texto;
      r.caixa.classList.toggle("invalido", Boolean(texto));
      if (!r.grupo) r.el.setAttribute("aria-invalid", String(Boolean(texto)));
      if (texto && !primeira) primeira = r;
    }
    return primeira;
  };
  // depois da primeira tentativa, as mensagens somem conforme a pessoa corrige
  const revalidar = () => { if (tentou && !validar()) avisar(""); };
  form.addEventListener("input", revalidar);
  form.addEventListener("change", revalidar);
  form.addEventListener("reset", () => {
    tentou = false;
    for (const r of regras) {
      r.erro.hidden = true;
      r.erro.textContent = "";
      r.caixa.classList.remove("invalido");
      if (!r.grupo) r.el.removeAttribute("aria-invalid");
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (enviando) return; // evita envio duplicado
    tentou = true;
    const falha = validar();
    if (falha) {
      avisar("Não foi possível enviar. Preencha todos os campos destacados.");
      for (const r of regras) {
        if (!r.caixa.classList.contains("invalido")) continue;
        r.caixa.classList.remove("tremer");
        void r.caixa.offsetWidth; // reinicia a animação
        r.caixa.classList.add("tremer");
      }
      (falha.grupo ? falha.el.querySelector("input") : falha.el)?.focus({ preventScroll: true });
      const topo = falha.caixa.getBoundingClientRect().top;
      if (topo < 90 || topo > window.innerHeight * 0.8) {
        if (lenis) lenis.scrollTo(falha.caixa, { offset: -140 });
        else falha.caixa.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "center" });
      }
      return;
    }
    const endpoint = form.dataset.endpoint;
    if (!endpoint) {
      avisar("Formulário em configuração. Em breve você poderá enviar por aqui.");
      return;
    }
    const dados = new FormData(form);
    const servicos = dados.getAll("servicos").map(String);
    const corpo = {
      nome: String(dados.get("nome") ?? "").trim(),
      whatsapp: String(dados.get("whatsapp") ?? "").trim(),
      empresa_projeto: String(dados.get("empresa_projeto") ?? "").trim(),
      servicos: servicos.length ? servicos.join(", ") : "Nenhum selecionado"
    };

    enviando = true;
    if (botao) botao.disabled = true;
    form.setAttribute("aria-busy", "true");
    avisar("Enviando…");
    try {
      const resp = await fetch(endpoint, {
        method: "POST",
        body: JSON.stringify(corpo),
        headers: { Accept: "application/json", "Content-Type": "application/json" }
      });
      if (!resp.ok) throw new Error(String(resp.status));
      form.reset();
      mostrarSucesso();
    } catch {
      // os dados preenchidos ficam no formulário para tentar de novo
      avisar("Não foi possível enviar sua solicitação. Tente novamente.");
    } finally {
      enviando = false;
      if (botao) botao.disabled = false;
      form.removeAttribute("aria-busy");
    }
  });
});
