// Rastro de criativos que segue o mouse no topo da página de Projetos (ver TrilhaCriativos.astro).

const DISTANCIA = 0.5; // fração da largura do quadro que o mouse precisa andar para surgir outro
const MAXIMO = 10; // quadros visíveis ao mesmo tempo
const PARADO_MS = 160; // sem movimento por esse tempo = mouse parado
const INTERVALO_SAIDA = 55; // atraso entre cada quadro ao sumir

export function iniciarTrilhaCriativos(reduzido: boolean, podeHover: boolean) {
  if (reduzido || !podeHover) return;

  document.querySelectorAll<HTMLElement>('[data-trilha-criativos]').forEach((trilha) => {
    const secao = trilha.parentElement;
    if (!secao) return;
    const imagens: string[] = JSON.parse(trilha.dataset.imagens || '[]');
    if (!imagens.length) return;

    let proxima = 0;
    let ultimoX = 0;
    let ultimoY = 0;
    let temPonto = false;
    let parado = 0;
    let carregou = false;
    const vivas: HTMLImageElement[] = [];

    // Quanto mais antigo no rastro, menor: dá a forma de onda
    const escalar = () => {
      const n = vivas.length;
      vivas.forEach((img, i) => img.style.setProperty('--s', String(1 - (n - 1 - i) * 0.07)));
    };

    const remover = (img: HTMLImageElement, atraso = 0) => {
      const i = vivas.indexOf(img);
      if (i >= 0) vivas.splice(i, 1);
      window.setTimeout(() => {
        img.classList.add('saindo');
        window.setTimeout(() => img.remove(), 600);
      }, atraso);
    };

    const sumirTudo = () => {
      [...vivas].forEach((img, i) => remover(img, i * INTERVALO_SAIDA));
      temPonto = false;
    };

    const criar = (x: number, y: number) => {
      const img = document.createElement('img');
      img.src = imagens[proxima];
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      proxima = (proxima + 1) % imagens.length;
      img.style.setProperty('--x', `${x}px`);
      img.style.setProperty('--y', `${y}px`);
      img.style.zIndex = String(vivas.length + 1);
      img.classList.add('entrando');
      trilha.appendChild(img);
      vivas.push(img);
      // z-index crescente para o mais novo ficar por cima
      vivas.forEach((v, i) => (v.style.zIndex = String(i + 1)));
      requestAnimationFrame(() => requestAnimationFrame(() => img.classList.remove('entrando')));
      if (vivas.length > MAXIMO) remover(vivas[0]);
      escalar();
    };

    secao.addEventListener('pointerenter', () => {
      if (carregou) return;
      carregou = true;
      imagens.forEach((src) => { const i = new Image(); i.src = src; });
    });

    secao.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = secao.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const largura = Math.min(200, Math.max(120, window.innerWidth * 0.11));

      if (!temPonto || Math.hypot(x - ultimoX, y - ultimoY) > largura * DISTANCIA) {
        criar(x, y);
        ultimoX = x;
        ultimoY = y;
        temPonto = true;
      }

      window.clearTimeout(parado);
      parado = window.setTimeout(sumirTudo, PARADO_MS);
    });

    secao.addEventListener('pointerleave', () => {
      window.clearTimeout(parado);
      sumirTudo();
    });
  });
}
