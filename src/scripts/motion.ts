// Interações e animações do site. Tudo progressivo: sem JS, o conteúdo aparece normalmente.
import Lenis from 'lenis';
import './luz';
import { iniciarRodas } from './roda';
import { iniciarNumeros } from './numeros';
import { iniciarCarrosselCriativos } from './carrossel';
import { iniciarTrilhaCriativos } from './trilha';
import { iniciarTunel } from './tunel';
import { iniciarIdentidade } from './identidade';

const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const podeHover = window.matchMedia('(hover: hover) and (min-width: 901px)').matches;

/* Rolagem suave com inércia */
let lenis: Lenis | null = null;
if (!reduzido) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, anchors: { offset: -90 } });
  const raf = (t: number) => { lenis!.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

/* Roda de modelos: presa na tela, girada pela rolagem */
iniciarRodas(lenis);

/* Carrossel de criativos da Início */
iniciarCarrosselCriativos(lenis, reduzido, podeHover);

/* Rastro de criativos no topo de Projetos */
iniciarTrilhaCriativos(reduzido, podeHover);

/* Projetos: túnel 3D de criativos e kits de identidade visual */
iniciarTunel(lenis, reduzido);
iniciarIdentidade(lenis);

/* Seção Impacto: gráficos e números que contam ao entrar na tela */
iniciarNumeros(reduzido);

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
    { rootMargin: '0px 0px -6% 0px', threshold: 0.1 },
  );
  alvos.forEach((el) => io.observe(el));
} else {
  alvos.forEach((el) => el.classList.add('visivel'));
}

/* Efeitos ligados à rolagem: escala ([data-escala]) e parallax ([data-parallax-y]) */
const escalas = [...document.querySelectorAll<HTMLElement>('[data-escala]')];
const parallax = [...document.querySelectorAll<HTMLElement>('[data-parallax-y]')];
const cabecalho = document.querySelector<HTMLElement>('[data-cabecalho]');
let ultimoY = window.scrollY;

const aoRolar = () => {
  const y = window.scrollY;
  const vh = window.innerHeight;

  cabecalho?.classList.toggle('rolou', y > 20);
  const menuAberto = document.querySelector('.menu.aberto');
  cabecalho?.classList.toggle('escondido', !menuAberto && y > 500 && y > ultimoY + 2);
  if (y < ultimoY - 2) cabecalho?.classList.remove('escondido');
  ultimoY = y;

  if (reduzido) return;
  for (const el of escalas) {
    const r = el.getBoundingClientRect();
    // 0 quando o topo do elemento entra pela base da tela, 1 quando chega a 15% do topo
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.85)));
    el.style.setProperty('--progresso', p.toFixed(4));
  }
  for (const el of parallax) {
    const r = el.getBoundingClientRect();
    const centro = (r.top + r.height / 2 - vh / 2) / vh;
    el.style.setProperty('--py', `${(centro * Number(el.dataset.parallaxY || 60)).toFixed(1)}px`);
  }
};
window.addEventListener('scroll', aoRolar, { passive: true });
aoRolar();

/* Menu mobile */
const botaoMenu = document.querySelector<HTMLButtonElement>('[data-abrir-menu]');
const menu = document.getElementById('menu-principal');
botaoMenu?.addEventListener('click', () => {
  const aberto = botaoMenu.getAttribute('aria-expanded') === 'true';
  botaoMenu.setAttribute('aria-expanded', String(!aberto));
  menu?.classList.toggle('aberto', !aberto);
  if (aberto) lenis?.start(); else lenis?.stop();
  document.body.style.overflow = aberto ? '' : 'hidden';
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu?.classList.contains('aberto')) botaoMenu?.click();
});

/* Prévia que segue o cursor na lista de serviços */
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

/* Botões magnéticos: acompanham levemente o cursor */
if (podeHover && !reduzido) {
  document.querySelectorAll<HTMLElement>('[data-magnetico]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25;
      const y = (e.clientY - r.top - r.height / 2) * 0.35;
      el.style.transform = `translate(${x}px, ${y}px)`;
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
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
      lenis?.resize();
    }),
  );
});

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
