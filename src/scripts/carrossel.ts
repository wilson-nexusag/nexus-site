// Carrossel de criativos: laço infinito com velocidade própria, curva 3D côncava e interação pelo mouse.
// Arrastar (com inércia), rodinha/trackpad horizontal, setas do teclado, hover desacelera, clique amplia.
import type Lenis from 'lenis';

const VELOCIDADE = 46; // px por segundo em repouso
const LIMITE = 5000; // velocidade máxima depois de um arremesso

export function iniciarCarrosselCriativos(lenis: Lenis | null, reduzido: boolean, podeHover: boolean) {
  document.querySelectorAll<HTMLElement>('[data-carrossel-criativos]').forEach((raiz) => {
    const janela = raiz.querySelector<HTMLElement>('[data-janela]')!;
    const trilho = raiz.querySelector<HTMLElement>('[data-trilho]')!;
    const itens = [...raiz.querySelectorAll<HTMLElement>('[data-item]')];
    const midias = itens.map((li) => li.querySelector<HTMLElement>('.tela-frente')!);
    const videos = [...raiz.querySelectorAll<HTMLVideoElement>('.cc-trilho video')];
    const cursor = raiz.querySelector<HTMLElement>('[data-cursor]')!;
    const cursorTexto = raiz.querySelector<HTMLElement>('[data-cursor-texto]')!;
    const porCopia = itens.length / 3;
    document.body.append(cursor); // fora de ancestrais com transform, para o position: fixed valer a tela

    /* Medidas */
    let larguraCopia = 0;
    let larguraJanela = 0;
    let pos: { centro: number; meia: number }[] = [];
    let raio = 600;
    const medir = () => {
      larguraJanela = janela.clientWidth;
      // curva e câmera proporcionais à largura, para o efeito ser o mesmo em qualquer tela
      raio = larguraJanela * 0.38;
      janela.style.perspective = `${Math.round(larguraJanela * 0.52)}px`;
      larguraCopia = itens[porCopia].offsetLeft - itens[0].offsetLeft;
      pos = itens.map((li) => ({ centro: li.offsetLeft + li.offsetWidth / 2, meia: li.offsetWidth / 2 }));
    };
    medir();
    new ResizeObserver(medir).observe(janela);

    /* Estado */
    let deslocamento = 0; // dentro de [0, larguraCopia); a vista começa na cópia do meio
    let velocidade = reduzido ? 0 : VELOCIDADE;
    let fator = 1; // 1 normal, menor com o mouse em cima
    let arrastando = false;
    let moveu = false;
    let ultimoX = 0;
    let ultimoT = 0;
    let velArraste = 0;
    let alvoFoco: number | null = null;

    const embrulhar = () => {
      if (!larguraCopia) return;
      deslocamento = ((deslocamento % larguraCopia) + larguraCopia) % larguraCopia;
    };

    /* Desenho de cada quadro: espelho curvo à direita.
       Do centro para a esquerda os quadros ficam planos; do centro para a direita eles avançam
       na direção de quem olha (maiores) e giram, como a parede de um cilindro. Como a faixa anda
       para a esquerda, cada criativo nasce grande e virado e se endireita ao chegar ao meio. */
    const desenhar = () => {
      const x = larguraCopia + deslocamento;
      trilho.style.transform = `translate3d(${-x}px,0,0)`;
      const meio = larguraJanela / 2;
      const inicioCurva = meio - larguraJanela * 0.1; // onde a parede começa a dobrar
      for (let k = 0; k < itens.length; k++) {
        const cx = pos[k].centro - x; // centro do quadro na janela, sem 3D
        const n = (cx - meio) / meio;
        if (n < -1.6 || n > 3) continue;
        midias[k].style.setProperty('--px', `${(Math.max(-1, Math.min(1, n)) * -12).toFixed(1)}px`);
        const s = cx - inicioCurva; // distância percorrida sobre a parede depois da dobra
        if (reduzido || s <= 0) {
          itens[k].style.transform = '';
          continue;
        }
        // Arco de raio R curvado na direção de quem olha: os quadros seguem colados, giram e avançam.
        const ang = Math.min(s / raio, 1.4);
        const dx = raio * Math.sin(ang) - s;
        const dz = raio * (1 - Math.cos(ang));
        itens[k].style.transform = `translate3d(${dx.toFixed(1)}px,0,${dz.toFixed(1)}px) rotateY(${(-ang).toFixed(4)}rad)`;
      }
    };

    /* Texto do cursor: muda também quando um quadro desliza para baixo do mouse parado */
    let mouseX = 0;
    let mouseY = 0;
    let sobreAntes = false;
    const atualizarCursor = () => {
      if (!cursor.classList.contains('ativo')) return;
      const sobre = !arrastando && !!document.elementFromPoint(mouseX, mouseY)?.closest('.cc-quadro');
      if (sobre === sobreAntes) return;
      sobreAntes = sobre;
      cursor.classList.toggle('ampliar', sobre);
      cursorTexto.textContent = sobre ? 'Ampliar' : 'Arraste';
    };

    /* Laço de animação, ativo só com a seção na tela */
    let ativo = false;
    let antes = 0;
    const passo = (t: number) => {
      if (!ativo) return;
      const dt = Math.min(0.05, (t - (antes || t)) / 1000);
      antes = t;
      if (!arrastando) {
        if (alvoFoco !== null) {
          deslocamento += (alvoFoco - deslocamento) * (1 - Math.exp(-dt * 8));
          velocidade = 0;
        } else {
          const alvo = reduzido ? 0 : VELOCIDADE * fator;
          velocidade += (alvo - velocidade) * (1 - Math.exp(-dt * 2.2));
          deslocamento += velocidade * dt;
          embrulhar();
        }
      }
      desenhar();
      atualizarCursor();
      requestAnimationFrame(passo);
    };
    new IntersectionObserver(([e]) => {
      const estava = ativo;
      ativo = e.isIntersecting;
      if (ativo && !estava) { antes = 0; requestAnimationFrame(passo); }
      if (!reduzido) videos.forEach((v) => (ativo ? v.play().catch(() => {}) : v.pause()));
    }, { rootMargin: '120px 0px' }).observe(raiz);
    desenhar();

    /* Arrastar com o mouse ou o dedo */
    let inicioX = 0;
    janela.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      arrastando = true;
      moveu = false;
      alvoFoco = null;
      inicioX = ultimoX = e.clientX;
      ultimoT = performance.now();
      velArraste = 0;
      cursor.classList.add('apertado');
    });
    window.addEventListener('pointermove', (e) => {
      if (!arrastando) return;
      const dx = e.clientX - ultimoX;
      const agora = performance.now();
      const dtp = Math.max(1, agora - ultimoT);
      if (!moveu && Math.abs(e.clientX - inicioX) > 6) {
        moveu = true;
        janela.classList.add('arrastando');
      }
      deslocamento -= dx;
      embrulhar();
      velArraste = velArraste * 0.6 + (-dx / dtp) * 1000 * 0.4;
      velocidade = velArraste;
      ultimoX = e.clientX;
      ultimoT = agora;
    });
    const soltar = () => {
      if (!arrastando) return;
      arrastando = false;
      cursor.classList.remove('apertado');
      // se o mouse parou antes de soltar, não arremessa
      if (performance.now() - ultimoT > 90) velArraste = 0;
      velocidade = Math.max(-LIMITE, Math.min(LIMITE, velArraste));
      setTimeout(() => { janela.classList.remove('arrastando'); moveu = false; }, 0);
    };
    window.addEventListener('pointerup', soltar);
    window.addEventListener('pointercancel', soltar);
    // um arraste de verdade não abre o criativo
    janela.addEventListener('click', (e) => { if (moveu) { e.preventDefault(); e.stopPropagation(); } }, true);

    /* Rodinha e trackpad: só o movimento horizontal (ou Shift + rodinha) empurra a faixa */
    janela.addEventListener('wheel', (e) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!d) return;
      e.preventDefault();
      alvoFoco = null;
      deslocamento += d;
      embrulhar();
      velocidade = Math.max(-LIMITE, Math.min(LIMITE, velocidade + d * 14));
    }, { passive: false });

    /* Teclado */
    janela.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      alvoFoco = null;
      velocidade = (e.key === 'ArrowRight' ? 1 : -1) * 1400;
    });
    janela.addEventListener('focusin', (e) => {
      const li = (e.target as HTMLElement).closest<HTMLElement>('[data-item]');
      if (!li) return;
      const k = itens.indexOf(li);
      alvoFoco = pos[k].centro - larguraCopia - larguraJanela / 2;
    });
    janela.addEventListener('focusout', (e) => {
      if (!janela.contains(e.relatedTarget as Node)) {
        alvoFoco = null;
        embrulhar();
      }
    });

    /* Hover desacelera e mostra o cursor próprio */
    janela.addEventListener('pointerenter', () => { fator = 0.22; });
    janela.addEventListener('pointerleave', () => { fator = 1; cursor.classList.remove('ativo'); });
    if (podeHover) {
      janela.addEventListener('pointermove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.translate = `${mouseX}px ${mouseY}px`;
        cursor.classList.add('ativo');
        atualizarCursor();
      });
      window.addEventListener('scroll', () => cursor.classList.remove('ativo'), { passive: true });
    }

    /* Caixa de ampliação */
    const caixa = raiz.querySelector<HTMLDialogElement>('[data-caixa]')!;
    const palco = caixa.querySelector<HTMLElement>('[data-palco]')!;
    const nav = caixa.querySelector<HTMLElement>('[data-caixa-nav]')!;
    const contador = caixa.querySelector<HTMLElement>('[data-contador]')!;
    let telas: string[] = [];
    let atual = 0;

    const mostrarTela = () => {
      const img = document.createElement('img');
      img.src = telas[atual];
      img.alt = `Tela ${atual + 1} de ${telas.length}`;
      palco.replaceChildren(img);
      contador.textContent = `${atual + 1} de ${telas.length}`;
    };

    raiz.querySelectorAll<HTMLButtonElement>('.cc-quadro').forEach((botao) => {
      botao.addEventListener('click', () => {
        telas = JSON.parse(botao.dataset.imagens || '[]');
        atual = 0;
        caixa.querySelector('[data-caixa-nicho]')!.textContent = botao.dataset.nicho || '';
        caixa.querySelector('[data-caixa-tipo]')!.textContent = botao.dataset.tipo || '';
        if (botao.dataset.video) {
          const v = document.createElement('video');
          Object.assign(v, { src: botao.dataset.video, poster: telas[0], muted: true, loop: true, playsInline: true, autoplay: true, controls: true });
          palco.replaceChildren(v);
        } else {
          mostrarTela();
        }
        nav.hidden = telas.length < 2 || !!botao.dataset.video;
        caixa.showModal();
        lenis?.stop();
      });
    });

    const ir = (passoTela: number) => {
      if (telas.length < 2) return;
      atual = (atual + passoTela + telas.length) % telas.length;
      mostrarTela();
    };
    caixa.querySelector('[data-anterior]')!.addEventListener('click', () => ir(-1));
    caixa.querySelector('[data-proxima]')!.addEventListener('click', () => ir(1));
    caixa.querySelector('[data-fechar]')!.addEventListener('click', () => caixa.close());
    caixa.addEventListener('click', (e) => { if (e.target === caixa) caixa.close(); });
    caixa.addEventListener('keydown', (e) => {
      if (nav.hidden) return;
      if (e.key === 'ArrowRight') ir(1);
      if (e.key === 'ArrowLeft') ir(-1);
    });
    caixa.addEventListener('close', () => {
      palco.replaceChildren();
      lenis?.start();
    });
  });
}
