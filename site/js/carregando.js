// Tela de carregamento (estilos em site/css/carregando.css).
// Script comum, carregado no <head> logo depois do script de tema, para a tela já existir na primeira pintura.
// Aparece só quando o site é aberto pela primeira vez na aba (ou chega de outro site) e quando a página é atualizada.
// Nas trocas por link do próprio site quem cobre a tela é a "Maré" (transicao.js), e aí esta tela não entra.
// Fica no ar até a página terminar de carregar (no mínimo o tempo de o símbolo se montar, no máximo 7 s)
// e sai subindo com a borda em curva, como a chegada da Maré. Sem JS, nada aparece.
(function () {
  var raiz = document.documentElement;
  if (raiz.classList.contains('transicao-entrando')) return;

  var tipo = '';
  try { tipo = performance.getEntriesByType('navigation')[0].type; } catch (e) {}
  var primeira;
  try {
    primeira = !sessionStorage.getItem('nexus-aberto');
    sessionStorage.setItem('nexus-aberto', '1');
  } catch (e) {
    // sem sessionStorage: conta como primeira vez quem não veio de uma página do próprio site
    primeira = !document.referrer || document.referrer.indexOf(location.origin + '/') !== 0;
  }
  if (tipo === 'back_forward' || (!primeira && tipo !== 'reload')) return;

  var reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOVER = 'cubic-bezier(0.76, 0, 0.24, 1)';
  var SUBIR = 'cubic-bezier(0.65, 0, 0.15, 1)';
  var MINIMO = reduzido ? 400 : 1900, MAXIMO = 7000, SUBIDA = 1000;

  // Símbolo da Nexus (mesma geometria do símbolo vivo): anéis, ligações, X com furo, nós e os quatro pontos
  // na ordem dele (roxo em cima, laranja à direita, verde embaixo, lilás à esquerda)
  var ligacoes = ['M-43.8 -43.8L0 -84', 'M43.8 -43.8L0 -84', 'M43.8 -43.8L62 0', 'M43.8 43.8L62 0',
    'M43.8 43.8L0 72', 'M-43.8 43.8L0 72', 'M-43.8 43.8L-46 0', 'M-43.8 -43.8L-46 0'];
  var pontos = [[0, -84, 'var(--ponto-topo)'], [62, 0, 'var(--laranja)'], [0, 72, 'var(--ponto-base)'], [-46, 0, 'var(--ponto-esq)']];
  var svg =
    '<svg class="marca" viewBox="-110 -110 220 220" focusable="false">' +
      '<mask id="carregando-furo" maskUnits="userSpaceOnUse" x="-110" y="-110" width="220" height="220">' +
        '<rect x="-110" y="-110" width="220" height="220" fill="#fff"></rect><circle r="7" fill="#000"></circle>' +
      '</mask>' +
      '<circle class="anel dentro" r="60" pathLength="1"></circle>' +
      '<circle class="anel" r="90"></circle>' +
      '<circle class="progresso" r="90" pathLength="1"></circle>' +
      '<g class="ligacoes">' + ligacoes.map(function (d) { return '<path pathLength="1" d="' + d + '"></path>'; }).join('') + '</g>' +
      '<g mask="url(#carregando-furo)"><path class="x" d="M-43.80 -43.80C-3.07 -3.07 3.07 -3.07 43.80 -43.80C3.07 -3.07 3.07 3.07 43.80 43.80C3.07 3.07 -3.07 3.07 -43.80 43.80C-3.07 3.07 -3.07 -3.07 -43.80 -43.80Z"></path></g>' +
      '<g class="nos"><circle cx="-43.8" cy="-43.8" r="6"></circle><circle cx="43.8" cy="-43.8" r="6"></circle><circle cx="43.8" cy="43.8" r="6"></circle><circle cx="-43.8" cy="43.8" r="6"></circle></g>' +
      pontos.map(function (p, i) {
        var a = 'cx="' + p[0] + '" cy="' + p[1] + '" r="12" style="--cor:' + p[2] + ';--i:' + i + '"';
        return '<circle class="onda" ' + a + '></circle><circle class="ponto" ' + a + '></circle>';
      }).join('') +
    '</svg>';

  var el = document.createElement('div');
  el.className = 'tela-carregando';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="cortina"><div class="miolo"></div><div class="curva"></div></div><div class="brilho"></div>' + svg;
  el.setAttribute('data-c-carregando', '');
  var partes = el.querySelectorAll('*');
  for (var i = 0; i < partes.length; i++) partes[i].setAttribute('data-c-carregando', '');

  // O <body> ainda não existe: a tela entra direto no <html>, antes dele
  raiz.classList.add('carregando');
  raiz.appendChild(el);

  // Enquanto cobre a página, a rolagem não passa para ela
  var segurar = function (e) { e.preventDefault(); e.stopPropagation(); };
  el.addEventListener('wheel', segurar, { passive: false });
  el.addEventListener('touchmove', segurar, { passive: false });

  var removido = false;
  var remover = function () {
    if (removido) return;
    removido = true;
    raiz.classList.remove('carregando');
    if (el.parentNode) el.parentNode.removeChild(el);
  };
  // garantia: aconteça o que acontecer, a página aparece
  setTimeout(remover, MAXIMO + 3000);

  // Progresso do anel de fora: anda sozinho até perto do fim e só fecha quando a página terminou de carregar
  var alvo = 0.3, p = 0, inicio = performance.now();
  document.addEventListener('DOMContentLoaded', function () { alvo = Math.max(alvo, 0.65); });
  window.addEventListener('load', function () { alvo = 1; });
  if (document.readyState === 'complete') alvo = 1;

  var saindo = false;
  var sair = function () {
    saindo = true;
    el.style.pointerEvents = 'none';
    if (reduzido || !el.animate) {
      raiz.classList.remove('carregando');
      el.style.transition = 'opacity 0.35s ease';
      el.style.opacity = '0';
      setTimeout(remover, 400);
      return;
    }
    var H = innerHeight, curva = Math.round(Math.min(220, H * 0.22)), atraso = 280;
    el.style.setProperty('--curva', curva + 'px');
    el.querySelector('.miolo').style.height = H + 'px';
    // o símbolo se recolhe e as luzes apagam
    el.querySelector('.marca').animate(
      [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.82)' }],
      { duration: 450, easing: MOVER, fill: 'forwards' }
    );
    el.querySelector('.brilho').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: 'ease-out', fill: 'forwards' });
    // a tela sobe, com a curva aparecendo na borda de trás e relaxando no fim
    el.querySelector('.cortina').animate(
      [{ transform: 'translate3d(0, 0, 0)' }, { transform: 'translate3d(0, ' + (-(H + curva) - 2) + 'px, 0)' }],
      { duration: SUBIDA, delay: atraso, easing: MOVER, fill: 'forwards' }
    );
    el.querySelector('.curva').animate(
      [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)', offset: 0.5 }, { transform: 'scaleY(0.5)' }],
      { duration: SUBIDA, delay: atraso, easing: 'ease-in-out', fill: 'both' }
    );
    // o conteúdo sobe até o lugar logo atrás da tela (sem fill: depois volta ao normal)
    var main = document.querySelector('main');
    if (main) main.animate(
      [{ transform: 'translateY(14vh)' }, { transform: 'none' }],
      { duration: SUBIDA + 150, delay: atraso, easing: SUBIR, fill: 'backwards' }
    );
    // as entradas da página (data-revelar, títulos por palavra) começam quando a tela já está abrindo
    setTimeout(function () { raiz.classList.remove('carregando'); }, atraso + 150);
    setTimeout(remover, atraso + SUBIDA + 80);
  };

  var quadro = function (t) {
    if (removido || saindo) return;
    if (t - inicio > MAXIMO) alvo = 1;
    p += (alvo - p) * (alvo === 1 ? 0.14 : 0.03);
    if (alvo === 1 && 1 - p < 0.004) p = 1;
    el.style.setProperty('--progresso', p.toFixed(4));
    if (p === 1 && t - inicio >= MINIMO) sair();
    else requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
})();
