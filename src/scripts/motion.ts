// Interações e animações do site. Tudo progressivo: sem JS, o conteúdo aparece normalmente.

const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Revelar ao rolar: [data-revelar], títulos por palavra e o símbolo */
const alvos = document.querySelectorAll<HTMLElement>('[data-revelar], [data-palavras], [data-revelar-simbolo]');
if ('IntersectionObserver' in window && !reduzido) {
  const io = new IntersectionObserver(
    (entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) {
          e.target.classList.add('visivel');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  alvos.forEach((el) => io.observe(el));
} else {
  alvos.forEach((el) => el.classList.add('visivel'));
}

/* Cabeçalho: fundo ao rolar, some ao descer e volta ao subir */
const cabecalho = document.querySelector<HTMLElement>('[data-cabecalho]');
let ultimoY = window.scrollY;
window.addEventListener(
  'scroll',
  () => {
    const y = window.scrollY;
    cabecalho?.classList.toggle('rolou', y > 20);
    const menuAberto = document.querySelector('.menu.aberto');
    cabecalho?.classList.toggle('escondido', !menuAberto && y > 400 && y > ultimoY);
    ultimoY = y;
  },
  { passive: true },
);

/* Menu mobile */
const botaoMenu = document.querySelector<HTMLButtonElement>('[data-abrir-menu]');
const menu = document.getElementById('menu-principal');
botaoMenu?.addEventListener('click', () => {
  const aberto = botaoMenu.getAttribute('aria-expanded') === 'true';
  botaoMenu.setAttribute('aria-expanded', String(!aberto));
  menu?.classList.toggle('aberto', !aberto);
  document.body.style.overflow = aberto ? '' : 'hidden';
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu?.classList.contains('aberto')) botaoMenu?.click();
});

/* Prévia que segue o cursor na lista de serviços */
const podeHover = window.matchMedia('(hover: hover) and (min-width: 901px)').matches;
if (podeHover) {
  document.querySelectorAll<HTMLElement>('[data-lista-previa]').forEach((lista) => {
    lista.addEventListener('pointermove', (e) => {
      lista.style.setProperty('--mx', `${e.clientX}px`);
      lista.style.setProperty('--my', `${e.clientY}px`);
    });
    lista.querySelectorAll<HTMLElement>('.linha').forEach((linha) => {
      linha.addEventListener('pointerenter', () => linha.classList.add('ativo'));
      linha.addEventListener('pointerleave', () => linha.classList.remove('ativo'));
    });
  });
}

/* Faixas arrastáveis (projetos e processo) */
document.querySelectorAll<HTMLElement>('[data-arrastar]').forEach((faixa) => {
  let inicioX = 0;
  let inicioScroll = 0;
  let movendo = false;
  let moveu = false;
  faixa.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    movendo = true;
    moveu = false;
    inicioX = e.clientX;
    inicioScroll = faixa.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!movendo) return;
    const dx = e.clientX - inicioX;
    if (Math.abs(dx) > 5) {
      moveu = true;
      faixa.classList.add('arrastando');
    }
    faixa.scrollLeft = inicioScroll - dx;
  });
  window.addEventListener('pointerup', () => {
    movendo = false;
    setTimeout(() => faixa.classList.remove('arrastando'), 0);
  });
  faixa.addEventListener('click', (e) => { if (moveu) e.preventDefault(); }, true);
  faixa.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && e.shiftKey) {
      faixa.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, { passive: false });
});

/* Filtro da galeria de projetos */
document.querySelectorAll<HTMLElement>('[data-galeria]').forEach((galeria) => {
  const botoes = galeria.querySelectorAll<HTMLButtonElement>('[data-filtro]');
  const itens = galeria.querySelectorAll<HTMLElement>('[data-categoria]');
  const vazio = galeria.querySelector<HTMLElement>('[data-vazio]');
  botoes.forEach((b) =>
    b.addEventListener('click', () => {
      const filtro = b.dataset.filtro;
      botoes.forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      galeria.classList.toggle('filtrado', filtro !== 'todos');
      let visiveis = 0;
      itens.forEach((item) => {
        const mostra = filtro === 'todos' || item.dataset.categoria === filtro;
        item.hidden = !mostra;
        if (mostra) {
          visiveis++;
          item.classList.remove('visivel');
          requestAnimationFrame(() => requestAnimationFrame(() => item.classList.add('visivel')));
        }
      });
      if (vazio) vazio.hidden = visiveis > 0;
    }),
  );
});

/* Símbolo do topo: leve parallax com o mouse */
const heroSimbolo = document.querySelector<HTMLElement>('[data-parallax]');
if (heroSimbolo && podeHover && !reduzido) {
  window.addEventListener('pointermove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    heroSimbolo.style.setProperty('--px', `${x * 14}px`);
    heroSimbolo.style.setProperty('--py', `${y * 14}px`);
  });
}

/* Máscara de telefone */
document.querySelectorAll<HTMLInputElement>('[data-mascara-tel]').forEach((input) => {
  input.addEventListener('input', () => {
    const d = input.value.replace(/\D/g, '').slice(0, 11);
    let v = d;
    if (d.length > 2) v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) v = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
    input.value = v;
  });
});

/* Formulário: destino ainda não configurado */
document.querySelectorAll<HTMLFormElement>('[data-formulario]').forEach((form) => {
  form.addEventListener('submit', async (e) => {
    const aviso = form.querySelector<HTMLElement>('[data-aviso]');
    const endpoint = form.dataset.endpoint;
    e.preventDefault();
    if (!endpoint) {
      if (aviso) aviso.textContent = 'Formulário em configuração. Em breve você poderá enviar por aqui.';
      return;
    }
    try {
      const resp = await fetch(endpoint, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!resp.ok) throw new Error(String(resp.status));
      form.reset();
      if (aviso) aviso.textContent = 'Recebemos o seu contato. Vamos falar com você pelo WhatsApp em breve.';
    } catch {
      if (aviso) aviso.textContent = 'Não foi possível enviar agora. Tente novamente em instantes.';
    }
  });
});
