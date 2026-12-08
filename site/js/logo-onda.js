// Logotipo da barra: uma ondinha corre pelas letras por onde o mouse passa.
// No hover, o logotipo é desenhado num canvas em fatias verticais de 1px. Cada fatia é um ponto de uma
// corda elástica: o mouse empurra os pontos perto dele e a onda se espalha para os lados até acalmar.
// Quando tudo para, o canvas some e volta a <img> original. Sem mouse ou com movimento reduzido, nada muda.

const RIGIDEZ = 0.22; // quanto cada fatia puxa as vizinhas (velocidade da onda)
const VOLTA = 0.012; // puxão de volta para a posição original
const ATRITO = 0.965; // quanto a onda perde a cada passo
const LIMITE = 7; // deslocamento máximo, em px (cabe na folga de cima e de baixo do SVG)

export function iniciarLogoOnda(reduzido) {
  const logo = document.querySelector(".logo[data-c-cabecalho]");
  if (!logo || reduzido || !window.matchMedia("(hover: hover)").matches) return;

  const canvas = document.createElement("canvas");
  canvas.className = "onda";
  canvas.setAttribute("aria-hidden", "true");
  canvas.setAttribute("data-c-cabecalho", "");
  logo.append(canvas);
  const ctx = canvas.getContext("2d");
  const fonte = document.createElement("canvas"); // logotipo parado, na resolução da tela
  const fctx = fonte.getContext("2d");

  let largura = 0, dpr = 1, imgAtual = null;
  let h = new Float32Array(0), v = new Float32Array(0);
  let rodando = false, ultX = null;

  // Usa a <img> visível no tema atual e refaz a fonte se o tema ou o tamanho mudou
  const preparar = () => {
    const img = [...logo.querySelectorAll("img")].find((i) => i.offsetWidth > 0);
    if (!img || !img.complete || !img.naturalWidth) return false;
    const l = img.offsetWidth, a = img.offsetHeight, d = Math.min(2, window.devicePixelRatio || 1);
    if (img === imgAtual && l === largura && d === dpr) return true;
    imgAtual = img; largura = l; dpr = d;
    canvas.width = fonte.width = Math.round(l * d);
    canvas.height = fonte.height = Math.round(a * d);
    fctx.clearRect(0, 0, fonte.width, fonte.height);
    fctx.drawImage(img, 0, 0, fonte.width, fonte.height);
    h = new Float32Array(l); v = new Float32Array(l);
    return true;
  };

  const quadro = () => {
    let energia = 0;
    for (let s = 0; s < 2; s++) {
      for (let i = 0; i < largura; i++) {
        const esq = i > 0 ? h[i - 1] : h[i];
        const dir = i < largura - 1 ? h[i + 1] : h[i];
        v[i] = (v[i] + RIGIDEZ * (esq + dir - 2 * h[i]) - VOLTA * h[i]) * ATRITO;
      }
      for (let i = 0; i < largura; i++) h[i] = Math.max(-LIMITE, Math.min(LIMITE, h[i] + v[i]));
    }
    for (let i = 0; i < largura; i++) energia += Math.abs(h[i]) + Math.abs(v[i]);

    // Uma coluna de pixels da tela por vez, deslocada pela altura da fatia correspondente
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    for (let x = 0; x < W; x++) {
      const dy = h[Math.min(largura - 1, Math.floor(x / dpr))] * dpr;
      ctx.drawImage(fonte, x, 0, 1, H, x, dy, 1, H);
    }

    if (energia < 0.01 * largura) {
      h.fill(0); v.fill(0);
      logo.classList.remove("ondulando");
      rodando = false;
      return;
    }
    requestAnimationFrame(quadro);
  };

  logo.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || !preparar()) return;
    const r = logo.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * largura;
    const passo = ultX === null ? 0 : Math.abs(x - ultX);
    ultX = x;
    // Empurrão em forma de sino em volta do cursor, mais forte quanto mais rápido o mouse anda
    const forca = Math.min(2.4, 0.2 + passo * 0.35);
    for (let i = Math.max(0, Math.floor(x - 8)); i <= Math.min(largura - 1, Math.ceil(x + 8)); i++) {
      const d = (i - x) / 3.5;
      v[i] += forca * Math.exp(-d * d);
    }
    if (!rodando) {
      rodando = true;
      logo.classList.add("ondulando");
      requestAnimationFrame(quadro);
    }
  });
  logo.addEventListener("pointerleave", () => { ultX = null; });
}
