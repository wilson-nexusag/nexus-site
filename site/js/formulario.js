/* Formulário de diagnóstico ([data-formulario]): validação no estilo do site e dois jeitos de enviar.
   - Padrão (Início): envio para o Formspree (data-endpoint) via fetch, sem sair da página.
     Sem JS, o action do <form> faz o POST normal para o mesmo endereço.
   - WhatsApp (data-whatsapp="<número com DDI>", na página Contato e no modal): abre o WhatsApp da Nexus com uma
     mensagem pronta (nome, empresa e serviços) e manda uma cópia ao Formspree em segundo plano, para o pedido
     não se perder se a pessoa não chegar a enviar a mensagem.
   Estilos em site/css/formulario.css. */

// "a, b e c"
const juntar = (lista) => (lista.length < 2 ? lista.join("") : `${lista.slice(0, -1).join(", ")} e ${lista.at(-1)}`);

export function mensagemWhatsApp({ nome, empresa_projeto, servicos }) {
  return [
    `Olá, Nexus! Meu nome é ${nome}, da empresa ${empresa_projeto}.`,
    `Tenho interesse em: ${juntar(servicos)}.`,
    "Quero o meu diagnóstico gratuito."
  ].join("\n\n");
}

export function iniciarFormularios(lenis, reduzido) {
  document.querySelectorAll("[data-formulario]").forEach((form) => iniciarFormulario(form, lenis, reduzido));
}

export function iniciarFormulario(form, lenis, reduzido) {
  if (form.dataset.formularioPronto) return;
  form.dataset.formularioPronto = "true";
  const aviso = form.querySelector("[data-aviso]");
  const botao = form.querySelector('[type="submit"]');
  const noModal = Boolean(form.closest("dialog"));
  let enviando = false;
  const avisar = (texto) => { if (aviso) aviso.textContent = texto; };

  // Leva um elemento para a tela: dentro do modal rola só o modal (a página fica parada atrás)
  const rolarAte = (el) => {
    if (lenis && !noModal) lenis.scrollTo(el, { offset: -140 });
    else el.scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "center" });
  };

  // Máscara de telefone
  form.querySelectorAll("[data-mascara-tel]").forEach((input) => {
    input.addEventListener("input", () => {
      const d = input.value.replace(/\D/g, "").slice(0, 11);
      let v = d;
      if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
      if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
      input.value = v;
    });
  });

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
    if (topo < 0 || topo > window.innerHeight * 0.5) rolarAte(form);
    if (!reduzido) await esperar(750);
    form.style.height = "";
    form.style.overflow = "";
    lenis?.resize();
  };

  const recomecar = () => {
    if (!sucesso || sucesso.hidden) return;
    sucesso.classList.remove("visivel");
    simbolo?.classList.remove("visivel");
    sucesso.hidden = true;
    form.classList.remove("recolhido");
    // os campos voltam com a mesma entrada escalonada
    requestAnimationFrame(() => requestAnimationFrame(() => {
      form.classList.remove("enviado");
      lenis?.resize();
    }));
  };
  sucesso?.querySelector("[data-enviar-outra]")?.addEventListener("click", () => {
    recomecar();
    form.querySelector("input")?.focus({ preventScroll: true });
  });
  // o modal chama isto ao abrir de novo depois de um envio
  form.addEventListener("recomecar", recomecar);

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

  const lerDados = () => {
    const dados = new FormData(form);
    const servicos = dados.getAll("servicos").map(String);
    return {
      nome: String(dados.get("nome") ?? "").trim(),
      whatsapp: String(dados.get("whatsapp") ?? "").trim(),
      empresa_projeto: String(dados.get("empresa_projeto") ?? "").trim(),
      servicos
    };
  };
  const corpoFormspree = (d) => JSON.stringify({ ...d, servicos: d.servicos.length ? d.servicos.join(", ") : "Nenhum selecionado" });
  const cabecalhos = { Accept: "application/json", "Content-Type": "application/json" };

  // Modo WhatsApp: abre a conversa com a mensagem pronta. Precisa rodar ainda dentro do clique (sem await antes),
  // senão o navegador bloqueia a nova aba.
  const enviarWhatsApp = (dados) => {
    const url = `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(mensagemWhatsApp(dados))}`;
    const aba = window.open(url, "_blank");
    if (aba) aba.opener = null;
    else window.location.href = url; // nova aba bloqueada: abre na mesma
    // cópia do pedido para o Formspree, sem esperar a resposta
    const endpoint = form.dataset.endpoint;
    if (endpoint) {
      fetch(endpoint, { method: "POST", body: corpoFormspree({ ...dados, origem: "WhatsApp" }), headers: cabecalhos, keepalive: true }).catch(() => {});
    }
    form.reset();
    mostrarSucesso();
  };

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
      if (topo < 90 || topo > window.innerHeight * 0.8) rolarAte(falha.caixa);
      return;
    }
    const dados = lerDados();
    if (form.dataset.whatsapp) {
      enviarWhatsApp(dados);
      return;
    }
    const endpoint = form.dataset.endpoint;
    if (!endpoint) {
      avisar("Formulário em configuração. Em breve você poderá enviar por aqui.");
      return;
    }

    enviando = true;
    if (botao) botao.disabled = true;
    form.setAttribute("aria-busy", "true");
    avisar("Enviando…");
    try {
      const resp = await fetch(endpoint, { method: "POST", body: corpoFormspree(dados), headers: cabecalhos });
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
}
