// Tela de carregamento (estilos em site/css/carregando.css).
// Script comum, carregado no <head> logo depois do script de tema, para a tela já existir na primeira pintura.
// Aparece só quando o site é aberto pela primeira vez na aba (ou chega de outro site) e quando a página é atualizada.
// Nas trocas por link do próprio site quem cobre a tela é a "Maré" (transicao.js), e aí esta tela não entra.
// Fica no ar até a página terminar de carregar (no mínimo o tempo de o símbolo se montar, no máximo 7 s)
// e sai subindo com a borda em curva, como a chegada da Maré. Sem JS, nada aparece.
// Tem trilha sonora sincronizada com a montagem do símbolo (criarSom, no fim do arquivo), quando o navegador deixa tocar.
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
  // as animações do CSS começam agora: o som usa este instante como o zero da trilha
  var som = reduzido ? null : criarSom(performance.now());

  // Enquanto cobre a página, a rolagem não passa para ela
  var segurar = function (e) { e.preventDefault(); e.stopPropagation(); };
  el.addEventListener('wheel', segurar, { passive: false });
  el.addEventListener('touchmove', segurar, { passive: false });

  var removido = false;
  var remover = function () {
    if (removido) return;
    removido = true;
    if (som) som.sair(0);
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
    if (som) som.sair(atraso / 1000);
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

  /* Trilha sonora da abertura, gerada pelo navegador (Web Audio), sem arquivo de áudio. Segue os tempos do
     css/carregando.css: um acorde que abre junto com as luzes, um sopro enquanto o X gira, um toque grave quando os
     nós surgem, um brilho nas ligações, uma nota de piano elétrico por ponto (na ordem do símbolo, em arpejo), ecos
     baixinhos nas ondas e, na saída, o acorde se desfaz com um sopro que sobe junto com a tela e uma nota grave.
     Tudo passa por um eco suave.
     O navegador só deixa tocar som depois que a pessoa interagiu com o site, e esta tela só aparece na primeira
     abertura e ao atualizar a página: na maioria das vezes ela começa em silêncio. Se a pessoa clicar, tocar ou
     apertar uma tecla enquanto a tela está no ar, a trilha entra dali em diante (o que já passou fica de fora).
     O som nunca toca depois que a tela sai, fora de hora. */
  function criarSom(zero) {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || document.hidden) return null;
    var ctx;
    try { ctx = new Ctx(); } catch (e) { return null; }

    var tocando = false, encerrado = false, base = 0, ondas, sino, sopro, pad = [];
    var GESTOS = ['pointerdown', 'keydown', 'touchend'];
    var gesto = function () { try { ctx.resume().catch(function () {}); } catch (e) {} };
    var ouvirGestos = function (ligar) {
      GESTOS.forEach(function (n) { (ligar ? addEventListener : removeEventListener)(n, gesto, true); });
    };
    var encerrar = function () {
      if (encerrado) return;
      encerrado = true;
      ouvirGestos(false);
      try { ctx.close().catch(function () {}); } catch (e) {}
    };
    // instante da animação (s) → relógio do áudio; o que já passou entra na hora
    var em = function (s) { return Math.max(ctx.currentTime, base + s); };
    var agora = function () { return (performance.now() - zero) / 1000; };
    // momento da animação que já passou (quando a trilha entra atrasada, depois de um clique): fica de fora
    var passou = function (s) { return base + s < ctx.currentTime - 0.04; };

    function comecar() {
      if (tocando || encerrado) return;
      var t = agora();
      if (removido || saindo) return encerrar(); // a tela já está saindo: não toca mais
      tocando = true;
      ouvirGestos(false);
      base = ctx.currentTime - t;

      var comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -20; comp.ratio.value = 3;
      comp.connect(ctx.destination);
      var mestre = ctx.createGain(); mestre.gain.value = 0.6; mestre.connect(comp);
      // eco: resposta de sala gerada com ruído que se apaga
      var eco = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * 2.4), ir = ctx.createBuffer(2, n, ctx.sampleRate);
      for (var c = 0; c < 2; c++) {
        var d = ir.getChannelData(c);
        for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6);
      }
      eco.buffer = ir;
      var ecoVol = ctx.createGain(); ecoVol.gain.value = 0.32;
      eco.connect(ecoVol); ecoVol.connect(mestre);
      var voz = ctx.createGain(); voz.connect(mestre); voz.connect(eco);
      ondas = ctx.createGain(); ondas.connect(voz);
      var ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), r = ruido.getChannelData(0);
      for (var k = 0; k < r.length; k++) r[k] = Math.random() * 2 - 1;

      var envelope = function (g, t0, pico, ataque, fim) {
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(pico, t0 + ataque);
        g.gain.exponentialRampToValueAtTime(0.0001, fim);
      };
      // nota: piano elétrico suave (FM), o mesmo de js/som.js. Duas vozes levemente desafinadas, uma de cada lado;
      // o brilho do ataque (modulação) se apaga antes do corpo da nota, e um filtro arredonda o agudo
      sino = function (s, f, vol, destino) {
        if (passou(s)) return;
        var t0 = em(s), dur = 2.2, filtro = ctx.createBiquadFilter();
        filtro.type = 'lowpass'; filtro.Q.value = 0.5;
        filtro.frequency.setValueAtTime(Math.min(9000, f * 7), t0);
        filtro.frequency.exponentialRampToValueAtTime(Math.min(4000, f * 2.5), t0 + 0.9);
        filtro.connect(destino || voz);
        [[-5, -0.35], [5, 0.35]].forEach(function (v) {
          var port = ctx.createOscillator(), mod = ctx.createOscillator(), idx = ctx.createGain(), g = ctx.createGain();
          port.frequency.value = f; port.detune.value = v[0];
          mod.frequency.value = f; mod.detune.value = v[0];
          idx.gain.setValueAtTime(f * 1.8, t0);
          idx.gain.exponentialRampToValueAtTime(f * 0.08, t0 + 0.7);
          mod.connect(idx); idx.connect(port.frequency);
          envelope(g, t0, vol * 0.75, 0.012, t0 + dur);
          port.connect(g);
          if (ctx.createStereoPanner) { var p = ctx.createStereoPanner(); p.pan.value = v[1]; g.connect(p); p.connect(filtro); }
          else g.connect(filtro);
          [port, mod].forEach(function (o) { o.start(t0); o.stop(t0 + dur + 0.05); });
        });
      };
      // sopro: ruído num filtro que varre de f0 até f1
      sopro = function (s, dur, f0, f1, vol) {
        if (passou(s)) return;
        var t0 = em(s), fonte = ctx.createBufferSource(), filtro = ctx.createBiquadFilter(), g = ctx.createGain();
        fonte.buffer = ruido; fonte.loop = true;
        filtro.type = 'bandpass'; filtro.Q.value = 1.4;
        filtro.frequency.setValueAtTime(f0, t0);
        filtro.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
        envelope(g, t0, vol, dur * 0.55, t0 + dur);
        fonte.connect(filtro); filtro.connect(g); g.connect(voz);
        fonte.start(t0); fonte.stop(t0 + dur + 0.05);
      };
      // toque grave e curto
      var toque = function (s, vol) {
        if (passou(s)) return;
        var t0 = em(s), o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(150, t0);
        o.frequency.exponentialRampToValueAtTime(55, t0 + 0.18);
        envelope(g, t0, vol, 0.006, t0 + 0.3);
        o.connect(g); g.connect(voz);
        o.start(t0); o.stop(t0 + 0.35);
      };

      // 0 s: acorde (ré com nona) abre devagar, com o filtro abrindo junto com as luzes
      var filtroPad = ctx.createBiquadFilter(), gPad = ctx.createGain();
      filtroPad.type = 'lowpass'; filtroPad.Q.value = 0.7;
      // (entrando atrasado, o acorde ainda abre em pelo menos 0,6 s, sem estalo)
      var ini = em(0);
      filtroPad.frequency.setValueAtTime(250, ini);
      filtroPad.frequency.exponentialRampToValueAtTime(1600, Math.max(em(1.3), ini + 0.7));
      gPad.gain.setValueAtTime(0.0001, ini);
      gPad.gain.exponentialRampToValueAtTime(0.05, Math.max(em(1.2), ini + 0.6));
      filtroPad.connect(gPad); gPad.connect(voz);
      [146.83, 220, 293.66, 329.63].forEach(function (f) {
        [-6, 6].forEach(function (cents) {
          var o = ctx.createOscillator();
          o.type = 'triangle'; o.frequency.value = f; o.detune.value = cents;
          o.connect(filtroPad); o.start(ini);
          pad.push(o);
        });
      });
      pad.ganho = gPad;

      sopro(0.15, 1.1, 350, 2600, 0.07);          // o X gira até o lugar
      toque(0.45, 0.22);                          // os nós surgem
      sopro(0.55, 0.9, 3000, 7000, 0.025);        // as ligações correm até os pontos
      [587.33, 739.99, 880, 1318.51].forEach(function (f, i) {
        sino(0.95 + i * 0.12, f, 0.075);          // os quatro pontos acendem, na ordem do símbolo
        for (var v = 0; v < 4; v++) sino(1.6 + i * 0.5 + v * 2, f / 2, 0.03, ondas); // ondas de alcance
      });
    }

    if (ctx.state === 'running') comecar();
    else {
      ctx.onstatechange = function () { if (ctx.state === 'running') comecar(); };
      try { ctx.resume().catch(function () {}); } catch (e) {}
      // sem permissão o resume() fica esperando um gesto: o primeiro clique, toque ou tecla com a tela no ar libera
      // (sair() e remover() encerram tudo, então depois que a tela sai nada toca)
      ouvirGestos(true);
    }

    return {
      // atraso: quando a tela começa a subir (s a partir de agora)
      sair: function (atraso) {
        if (pad.saiu) return; // remover() chama de novo no fim: deixa a cauda do eco terminar
        if (!tocando || encerrado) return encerrar();
        pad.saiu = true;
        var t = ctx.currentTime, s = agora();
        ondas.gain.setTargetAtTime(0, t, 0.08);
        pad.ganho.gain.cancelScheduledValues(t);
        pad.ganho.gain.setValueAtTime(Math.max(pad.ganho.gain.value, 0.0001), t);
        pad.ganho.gain.exponentialRampToValueAtTime(0.0001, t + atraso + 1.3);
        pad.forEach(function (o) { o.stop(t + atraso + 1.4); });
        if (atraso > 0) {
          // o sopro sobe junto com a tela e uma nota grave (ré e lá) fecha a abertura
          var t0 = s + atraso;
          sopro(t0, 1, 300, 3200, 0.08);
          sino(t0 + 0.12, 293.66, 0.05);
          sino(t0 + 0.18, 440, 0.03);
        }
        setTimeout(encerrar, (atraso + 3.2) * 1000);
      }
    };
  }
})();
