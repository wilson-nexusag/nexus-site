// Motor de som do site (Web Audio): tudo gerado pelo navegador, sem arquivo de áudio nem serviço de fora.
// Usado pelo som das respostas do chat (chatbot.js). A tela de carregando tem uma cópia própria da mesma nota em
// carregando.js, porque é um script comum que roda no <head> antes dos módulos.
// O navegador só deixa tocar som depois que a pessoa interagiu com o site. Sem liberação, nada toca, e nada fica
// guardado para tocar depois, fora de hora.

let ctx = null, mestre = null, voz = null;

function montar() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return false;
  try { ctx = new Ctx(); } catch { return false; }
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -20; comp.ratio.value = 3;
  comp.connect(ctx.destination);
  mestre = ctx.createGain(); mestre.gain.value = 0.6; mestre.connect(comp);
  // eco: resposta de sala gerada com ruído que se apaga
  const eco = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * 2.2), ir = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6);
  }
  eco.buffer = ir;
  const ecoVol = ctx.createGain(); ecoVol.gain.value = 0.3;
  eco.connect(ecoVol); ecoVol.connect(mestre);
  voz = ctx.createGain(); voz.connect(mestre); voz.connect(eco);
  // a primeira interação libera o som para as próximas vezes nesta página
  ["pointerdown", "keydown"].forEach((ev) =>
    window.addEventListener(ev, () => { if (ctx.state === "suspended") ctx.resume().catch(() => {}); }, { once: true, capture: true }),
  );
  return true;
}

const envelope = (g, t0, pico, ataque, fim) => {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(pico, t0 + ataque);
  g.gain.exponentialRampToValueAtTime(0.0001, fim);
};

/* Pede o som. Resolve com as vozes (os tempos contam a partir de `marco`, um performance.now()) ou com null se o
   navegador não liberar em `limite` ms. */
export function pedirSom(marco = performance.now(), limite = 300) {
  if (document.hidden) return Promise.resolve(null);
  // Antes de qualquer interação não cria nada: um áudio criado bloqueado demora a soltar no primeiro clique e
  // perderia o som dele. Criado depois do clique, já nasce liberado.
  if (!ctx && navigator.userActivation && !navigator.userActivation.hasBeenActive) return Promise.resolve(null);
  if (!ctx && !montar()) return Promise.resolve(null);
  const vozes = () => {
    mestre.gain.cancelScheduledValues(ctx.currentTime);
    mestre.gain.setValueAtTime(0.6, ctx.currentTime);
    // instante s (em segundos depois do marco) no relógio do áudio; o que já passou entra na hora
    const em = (s) => Math.max(ctx.currentTime, ctx.currentTime + s - (performance.now() - marco) / 1000);
    return {
      // nota: piano elétrico suave (FM). Duas vozes levemente desafinadas, uma de cada lado; o brilho do ataque
      // (modulação) se apaga antes do corpo da nota, e um filtro arredonda o agudo
      sino(s, f, vol, dur = 2.2) {
        const t0 = em(s);
        const filtro = ctx.createBiquadFilter();
        filtro.type = "lowpass"; filtro.Q.value = 0.5;
        filtro.frequency.setValueAtTime(Math.min(9000, f * 7), t0);
        filtro.frequency.exponentialRampToValueAtTime(Math.min(4000, f * 2.5), t0 + 0.9);
        filtro.connect(voz);
        [[-5, -0.35], [5, 0.35]].forEach(([cents, lado]) => {
          const port = ctx.createOscillator(), mod = ctx.createOscillator(), idx = ctx.createGain(), g = ctx.createGain();
          port.frequency.value = f; port.detune.value = cents;
          mod.frequency.value = f; mod.detune.value = cents;
          idx.gain.setValueAtTime(f * 1.8, t0);
          idx.gain.exponentialRampToValueAtTime(f * 0.08, t0 + 0.7);
          mod.connect(idx); idx.connect(port.frequency);
          envelope(g, t0, vol * 0.75, 0.012, t0 + dur);
          port.connect(g);
          if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = lado; g.connect(p); p.connect(filtro); }
          else g.connect(filtro);
          [port, mod].forEach((o) => { o.start(t0); o.stop(t0 + dur + 0.05); });
        });
      },
    };
  };
  if (ctx.state === "running") return Promise.resolve(vozes());
  return new Promise((ok) => {
    let feito = false;
    const fim = (v) => { if (!feito) { feito = true; ok(v); } };
    ctx.resume().then(() => fim(ctx.state === "running" ? vozes() : null), () => fim(null));
    setTimeout(() => fim(null), limite); // sem liberação o resume() fica esperando um clique: desiste
  });
}
