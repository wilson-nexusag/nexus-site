/* Hélice de criativos: capa da página Serviços.
   Os posts do Instagram sobem numa espiral 3D: cada post se curva no cilindro, o verso aparece borrado e apagado
   atrás, e a rolagem da página gira a espiral. A hélice fica presa na tela (sticky) enquanto a página rola pelo
   trilho, com um passo de rolagem por post; depois do último, a página segue.
   Na espiral entram três serviços, três peças de cada: criativos (posts 1:1), criação de sites (capas 16:10) e
   identidade visual (pranchas 3:2). Cada peça tem a proporção dela; a coluna à direita mostra o serviço da peça da
   frente, com a descrição e o que inclui. Os carrosséis trocam de tela sozinhos e o clique abre a peça em tela
   cheia (os sites com o link para o modelo). As peças vêm dos botões de [data-helice-fonte]; sem JS, viram grade.

   Desenho, do mais rápido para o mais simples (o escolhido fica em data-render no trilho):
   - WebGL2: um canvas, duas chamadas à GPU por quadro (verso e frente); o verso borrado vem do mipmap.
   - Canvas 2D: para quando o navegador não tem WebGL2 (aceleração de hardware desligada, driver bloqueado).
     Cada post vira algumas fatias desenhadas com drawImage, a partir de cópias pequenas das imagens.
   Por quadro, o JS só calcula o ângulo de cada vaga (umas 25) e mexe nos sete títulos. */

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const mod = (a, n) => (a % n + n) % n;

/* Geometria. O raio se mede pela largura, pela altura e pelo vão entre o texto da capa e a coluna de títulos. */
const COMPACTO = 960;
const NORMAL = { porVolta: 5.5, raio: .26, raioMax: .36, desceY: 0 };
const ESTREITA = { porVolta: 5, raio: .4, raioMax: .3, desceY: .09 };
const VAO = .03;          // vão entre posts vizinhos, em fração do ângulo de cada um
const ENTRE_VOLTAS = .6;  // vão entre uma volta e a de baixo, em fração da altura do post
const PROFUNDIDADE = 3.6; // distância da câmera, em raios
const INCLINACAO = -10;   // graus: a espiral vista um pouco de cima
const CANTO = 12;         // px
const OPACIDADE_VERSO = .5;
/* Sensação */
const DESLIZE = 1.4;      // segundos que a espiral leva para assentar
const OMEGA = 5.8 / DESLIZE;
const ASSENTAR = 170;     // ms parado antes de encaixar no post mais perto
const TROCA_TELA = 2100;  // ms por tela de carrossel na frente
const VAO_TITULOS = 96;
const ABRE_TITULOS = 118; // px que os vizinhos se afastam do título da frente

function el(tag, classe, pai) {
  const e = document.createElement(tag);
  if (classe) e.className = classe;
  e.setAttribute("data-c-helice-criativos", "");
  pai?.appendChild(e);
  return e;
}

function corCss(el, nome) {
  const v = getComputedStyle(el).getPropertyValue(nome).trim();
  const m = /^#?([0-9a-f]{6})$/i.exec(v);
  if (!m) return [.14, .11, .28];
  const n = parseInt(m[1], 16);
  return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
}

/* Carrega cada imagem uma vez e avisa quando chega */
function carregarImagens(fontes, aoChegar) {
  fontes.forEach((src, i) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => aoChegar(img, i);
    img.src = src;
  });
}

/* Inclinação da espiral: Rz * Rx, como o rotateX(...) rotateZ(...) do CSS; y para cima. Column-major. */
function matrizInclinacao(graus, grausZ) {
  const ax = graus * Math.PI / 180, az = grausZ * Math.PI / 180;
  const cx = Math.cos(ax), sx = Math.sin(ax), cz = Math.cos(az), sz = Math.sin(az);
  const rx = [1, 0, 0, 0, cx, -sx, 0, sx, cx];
  const rz = [cz, -sz, 0, sz, cz, 0, 0, 0, 1];
  const m = new Float32Array(9);
  for (let c = 0; c < 3; c++) for (let r = 0; r < 3; r++) {
    let s = 0;
    for (let k = 0; k < 3; k++) s += rz[k * 3 + r] * rx[c * 3 + k];
    m[c * 3 + r] = s;
  }
  return m;
}
const aplicar = (m, x, y, z) => [m[0] * x + m[3] * y + m[6] * z, m[1] * x + m[4] * y + m[7] * z, m[2] * x + m[5] * y + m[8] * z];

/* ---------- Desenho em WebGL2 ---------- */

const VERT = `#version 300 es
layout(location=0) in vec2 aUV;
layout(location=1) in vec4 aVaga; // ângulo da vaga (rad), camada da textura, opacidade, altura (1 = quadrado)
uniform float uR, uSpan, uCardH, uPasso, uP;
uniform vec2 uCentro, uTela;
uniform mat3 uInclina;
uniform float uVerso, uCantoPx;
out vec2 vUV, vCanto;
out float vCamada, vOp, vFace;
void main() {
  float a = aVaga.x + (aUV.x - .5) * uSpan;
  vec3 p = uInclina * vec3(uR * sin(a), -uPasso * a / 6.2831853 + (.5 - aUV.y) * uCardH * aVaga.w, uR * cos(a));
  vec3 nrm = uInclina * vec3(sin(a), 0., cos(a));
  vFace = dot(nrm, vec3(0., 0., uP) - p);
  float w = (uP - p.z) / uP;
  gl_Position = vec4((uCentro.x * w + p.x) / uTela.x * 2. - w, w - (uCentro.y * w - p.y) / uTela.y * 2., -p.z / (uR * 3.) * w, w);
  vUV = vec2(uVerso > .5 ? 1. - aUV.x : aUV.x, aUV.y);
  vCamada = aVaga.y;
  vOp = aVaga.z;
  vCanto = min(vec2(uCantoPx / (uR * uSpan), uCantoPx / (uCardH * aVaga.w)), .5);
}`;

const FRAG = `#version 300 es
precision highp float;
precision highp sampler2DArray;
uniform sampler2DArray uTex;
uniform float uVerso, uBorrao, uOpVerso;
uniform vec3 uSuperficie;
in vec2 vUV, vCanto;
in float vCamada, vOp, vFace;
out vec4 cor;
void main() {
  if ((uVerso < .5) == (vFace < 0.)) discard;
  vec2 q = max(abs(vUV - .5) - (.5 - vCanto), 0.) / vCanto;
  float d = length(q) - 1.;
  float aa = max(fwidth(d), 1e-4);
  float m = 1. - smoothstep(-aa, aa, d);
  vec4 t = texture(uTex, vec3(vUV, vCamada), uVerso > .5 ? uBorrao : 0.);
  vec3 c = mix(uSuperficie, t.rgb, t.a);
  float a = m * vOp * (uVerso > .5 ? uOpVerso : 1.);
  cor = vec4(c * a, a);
}`;

function renderizadorGL(canvas, fontes, pronto, compacto) {
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const sh = (tipo, src) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "programa");

  const SEG = 24;
  const LADO = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), compacto ? 512 : 768);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.floor(Math.log2(LADO)) + 1, gl.RGBA8, LADO, LADO, fontes.length);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
  // começa transparente: o shader mostra a cor de superfície até a imagem chegar
  const zero = new Uint8Array(LADO * LADO * 4);
  for (let i = 0; i < fontes.length; i++) gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, LADO, LADO, 1, gl.RGBA, gl.UNSIGNED_BYTE, zero);
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  if (gl.getError() !== gl.NO_ERROR) throw new Error("textura");

  const reduzir = document.createElement("canvas");
  reduzir.width = reduzir.height = LADO;
  const rctx = reduzir.getContext("2d");
  let mip = 0;
  carregarImagens(fontes, (img, i) => {
    rctx.clearRect(0, 0, LADO, LADO);
    rctx.drawImage(img, 0, 0, LADO, LADO);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, LADO, LADO, 1, gl.RGBA, gl.UNSIGNED_BYTE, reduzir);
    // junta as imagens que chegam juntas num só generateMipmap
    cancelAnimationFrame(mip);
    mip = requestAnimationFrame(() => {
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      pronto();
    });
  });

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const malha = [];
  for (let i = 0; i <= SEG; i++) { const u = i / SEG; malha.push(u, 0, u, 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(malha), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const bufVagas = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, bufVagas);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(1, 1);
  gl.bindVertexArray(null);
  const U = {};
  for (const nome of ["uR", "uSpan", "uCardH", "uPasso", "uP", "uCentro", "uTela", "uInclina", "uVerso", "uTex", "uBorrao", "uOpVerso", "uSuperficie", "uCantoPx"]) U[nome] = gl.getUniformLocation(prog, nome);

  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => location.reload());

  return {
    nome: "webgl2",
    dprMax: 2,
    desenhar(geo, vagas, m, sup) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, bufVagas);
      gl.bufferData(gl.ARRAY_BUFFER, vagas, gl.DYNAMIC_DRAW);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
      gl.uniform1i(U.uTex, 0);
      gl.uniform1f(U.uR, geo.R);
      gl.uniform1f(U.uSpan, geo.span);
      gl.uniform1f(U.uCardH, geo.cardH);
      gl.uniform1f(U.uPasso, geo.passo);
      gl.uniform1f(U.uP, geo.P);
      gl.uniform2f(U.uCentro, geo.centroX, geo.centroY);
      gl.uniform2f(U.uTela, geo.w, geo.h);
      gl.uniformMatrix3fv(U.uInclina, false, m);
      gl.uniform1f(U.uBorrao, 4);
      gl.uniform1f(U.uOpVerso, OPACIDADE_VERSO);
      gl.uniform3f(U.uSuperficie, sup[0], sup[1], sup[2]);
      gl.uniform1f(U.uCantoPx, CANTO);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      const vertices = (SEG + 1) * 2;
      const qtd = vagas.length / 4;
      // verso primeiro; depois a frente, sempre por cima
      gl.uniform1f(U.uVerso, 1);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, vertices, qtd);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(U.uVerso, 0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, vertices, qtd);
      gl.bindVertexArray(null);
    }
  };
}

/* ---------- Desenho em Canvas 2D (sem WebGL2) ---------- */

function renderizador2D(canvas, fontes, pronto, compacto) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  // o verso vai num canvas próprio, atrás, em resolução bem menor: é borrado, e assim custa uma fração
  const ESCALA_VERSO = .4;
  const tras = el("canvas", "hx-canvas", null);
  tras.setAttribute("aria-hidden", "true");
  canvas.before(tras);
  const tctx = tras.getContext("2d");
  const SEG = compacto ? 10 : 14;
  const SEG_VERSO = 6;      // o verso é borrado: menos fatias bastam
  const LADO = compacto ? 320 : 448;
  const frente = new Array(fontes.length).fill(null);
  const borrado = new Array(fontes.length).fill(null);
  // verso pronto para pintar: borrado e já misturado com a cor do fundo, opaco (sem custo de transparência)
  let verso = new Array(fontes.length).fill(null);
  let fundoAtual = "";
  const misturar = (i) => {
    const v = document.createElement("canvas");
    v.width = v.height = 48;
    const vc = v.getContext("2d");
    vc.drawImage(borrado[i], 0, 0);
    vc.globalAlpha = 1 - OPACIDADE_VERSO;
    vc.fillStyle = fundoAtual;
    vc.fillRect(0, 0, 48, 48);
    verso[i] = v;
  };
  carregarImagens(fontes, (img, i) => {
    const f = document.createElement("canvas");
    f.width = f.height = LADO;
    f.getContext("2d").drawImage(img, 0, 0, LADO, LADO);
    const b = document.createElement("canvas");
    b.width = b.height = 48;
    const bc = b.getContext("2d");
    if ("filter" in bc) bc.filter = "blur(1.5px)";
    bc.drawImage(img, -2, -2, 52, 52);
    frente[i] = f;
    borrado[i] = b;
    if (fundoAtual) misturar(i);
    pronto();
  });
  const pedacos = [];
  return {
    nome: "canvas2d",
    dprMax: 1.25,
    desenhar(geo, vagas, m, sup, fundo) {
      const fundoCss = `rgb(${fundo.map((c) => Math.round(c * 255)).join(",")})`;
      if (fundoCss !== fundoAtual) {
        fundoAtual = fundoCss;
        verso = new Array(fontes.length).fill(null);
        borrado.forEach((b, i) => b && misturar(i));
      }
      const { R, P, span, passo, cardH, centroX, centroY, h } = geo;
      const dpr = canvas.width / geo.w;
      const tw = Math.round(geo.w * ESCALA_VERSO), th = Math.round(geo.h * ESCALA_VERSO);
      if (tras.width !== tw || tras.height !== th) {
        tras.width = tw;
        tras.height = th;
        tras.style.width = canvas.style.width;
        tras.style.height = canvas.style.height;
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      tctx.setTransform(1, 0, 0, 1, 0, 0);
      tctx.clearRect(0, 0, tw, th);
      let alt = cardH;
      const projetar = (a, v) => {
        const p = aplicar(m, R * Math.sin(a), -passo * a / TAU + (.5 - v) * alt, R * Math.cos(a));
        const w = (P - p[2]) / P;
        return [centroX + p[0] / w, centroY - p[1] / w, p[2]];
      };
      pedacos.length = 0;
      const qtd = vagas.length / 4;
      for (let r = 0; r < qtd; r++) {
        const x = vagas[r * 4], camada = vagas[r * 4 + 1], op = vagas[r * 4 + 2];
        alt = cardH * vagas[r * 4 + 3];
        if (op <= 0) continue;
        // corte rápido: vaga inteira fora da tela
        const yc = centroY + passo * x / TAU;
        if (yc < -cardH * 1.5 || yc > h + cardH * 1.5) continue;
        for (const lado of [true, false]) {
          const S = lado ? SEG : SEG_VERSO;
          for (let k = 0; k < S; k++) {
          const u0 = k / S, u1 = (k + 1) / S;
          const a0 = x + (u0 - .5) * span, a1 = x + (u1 - .5) * span, am = (a0 + a1) / 2;
          const nrm = aplicar(m, Math.sin(am), 0, Math.cos(am));
          const pm = aplicar(m, R * Math.sin(am), -passo * am / TAU, R * Math.cos(am));
          const deFrente = nrm[0] * -pm[0] + nrm[1] * -pm[1] + nrm[2] * (P - pm[2]) > 0;
          if (deFrente !== lado) continue;
          pedacos.push({ z: pm[2], deFrente, camada, op, u0, u1, tl: projetar(a0, 0), tr: projetar(a1, 0), bl: projetar(a0, 1), br: projetar(a1, 1) });
          }
        }
      }
      // verso primeiro, depois a frente, de trás para a frente
      pedacos.sort((p, q) => (p.deFrente - q.deFrente) || (p.z - q.z));
      const corSup = `rgb(${sup.map((c) => Math.round(c * 255)).join(",")})`;
      for (const p of pedacos) {
        const img = (p.deFrente ? frente : verso)[p.camada];
        const c = p.deFrente ? ctx : tctx;
        const esc = p.deFrente ? dpr : ESCALA_VERSO;
        // A fatia é um trapézio (perspectiva); o drawImage só faz paralelogramo. Encaixa pela média dos quatro
        // cantos, para o erro ficar dividido entre cima e baixo. De costas, a origem vai para a direita do pedaço:
        // a imagem fica legível, como na versão WebGL.
        const [e0, e1, d0, d1] = p.deFrente ? [p.tl, p.bl, p.tr, p.br] : [p.tr, p.br, p.tl, p.bl];
        let a = (d0[0] + d1[0] - e0[0] - e1[0]) / 2, b = (d0[1] + d1[1] - e0[1] - e1[1]) / 2;
        const cx = (e1[0] + d1[0] - e0[0] - d0[0]) / 2, cy = (e1[1] + d1[1] - e0[1] - d0[1]) / 2;
        const mx = (e0[0] + e1[0] + d0[0] + d1[0]) / 4, my = (e0[1] + e1[1] + d0[1] + d1[1]) / 4;
        const len = Math.hypot(a, b) || 1;
        const extra = (len + .8) / len; // cobre a emenda entre fatias
        const ox = mx - a / 2 - cx / 2, oy = my - b / 2 - cy / 2;
        a *= extra; b *= extra;
        c.setTransform(a * esc, b * esc, cx * esc, cy * esc, ox * esc, oy * esc);
        c.globalAlpha = p.op;
        if (img) {
          const L = img.width;
          const s0 = p.deFrente ? p.u0 : 1 - p.u1;
          c.drawImage(img, s0 * L, 0, Math.max(1, (p.u1 - p.u0) * L), L, 0, 0, 1, 1);
        } else if (p.deFrente) {
          c.fillStyle = corSup;
          c.fillRect(0, 0, 1, 1);
        }
      }
      ctx.globalAlpha = 1;
      tctx.globalAlpha = 1;
    }
  };
}

function iniciarHelice(trilho, lenis, reduzido, podeHover) {
  const palco = trilho.querySelector("[data-helice-palco]");
  const capa = trilho.querySelector("[data-helice-capa]");
  const botoes = [...trilho.querySelectorAll("[data-helice-fonte] button")];
  if (!palco || botoes.length < 2) return;

  const itens = botoes.map((b) => ({
    imagens: JSON.parse(b.dataset.imagens || "[]"),
    nicho: b.dataset.nicho || "",
    tipo: b.dataset.tipo || "",
    sub: b.dataset.sub || "",
    lista: JSON.parse(b.dataset.lista || "[]"),
    link: b.dataset.link || "",
    proporcao: Number(b.dataset.proporcao) || 1
  }));
  const n = itens.length;
  const tela = itens.map(() => 0);
  const fontes = [...new Set(itens.flatMap((it) => it.imagens))];
  const camadaDe = new Map(fontes.map((s, i) => [s, i]));

  /* Escolhe o desenho: WebGL2; se não houver ou falhar, Canvas 2D num canvas novo */
  const compactoInicial = window.innerWidth < COMPACTO;
  let precisaDesenhar = true;
  const pronto = () => { precisaDesenhar = true; acordar(); };
  let canvas = el("canvas", "hx-canvas", palco);
  canvas.setAttribute("aria-hidden", "true");
  let rend = null;
  try { rend = renderizadorGL(canvas, fontes, pronto, compactoInicial); } catch (e) { console.warn("Hélice: WebGL2 falhou, usando Canvas 2D.", e); }
  if (!rend) {
    canvas.remove();
    canvas = el("canvas", "hx-canvas", palco);
    canvas.setAttribute("aria-hidden", "true");
    rend = renderizador2D(canvas, fontes, pronto, compactoInicial);
  }
  if (!rend) { canvas.remove(); return; } // sem canvas nenhum: fica a grade
  trilho.dataset.render = rend.nome;

  let superficie = corCss(palco, "--superficie-2"), fundo = corCss(palco, "--fundo");
  window.addEventListener("nexus:tema", () => { requestAnimationFrame(() => { superficie = corCss(palco, "--superficie-2"); fundo = corCss(palco, "--fundo"); pronto(); }); });

  /* Títulos */
  el("div", "hx-veu hx-veu-topo", palco);
  el("div", "hx-veu hx-veu-base", palco);
  const colunaTitulos = el("div", "hx-titulos", palco);
  const titulos = Array.from({ length: 7 }, () => {
    const t = el("div", "hx-titulo", colunaTitulos);
    const fundo = el("span", "hx-titulo-fundo", t);
    const meta = el("p", "hx-meta", t);
    const nome = el("p", "hx-nome", t);
    const sub = el("p", "hx-sub", t);
    const lista = el("ul", "hx-lista", t);
    return { t, fundo, meta, nome, sub, lista, v: NaN, ativo: false, curto: null, sumido: null };
  });

  let geo = null;
  let compacto = false;
  let dadosVagas = new Float32Array(0);

  const medir = () => {
    const w = palco.clientWidth || 1200;
    const h = palco.clientHeight || 800;
    compacto = w < COMPACTO;
    const cfg = compacto ? ESTREITA : NORMAL;
    let esq = 0, dir = 0;
    if (!compacto) {
      const rp = palco.getBoundingClientRect();
      if (capa) esq = capa.getBoundingClientRect().right - rp.left + 24;
      dir = rp.right - colunaTitulos.getBoundingClientRect().left + 24;
    }
    const livre = Math.max(200, w - esq - dir);
    const R = Math.max(60, Math.min(w * cfg.raio, h * cfg.raioMax, compacto ? Infinity : livre / 2 * .94));
    const A = TAU / cfg.porVolta;
    const span = A * (1 - VAO);
    const cardW = R * span;            // largura medida na curva
    const cardH = cardW;               // posts quadrados, 1:1
    const passo = cardH * (1 + ENTRE_VOLTAS);
    const P = R * PROFUNDIDADE;
    const lente = P / (P - R);
    const metade = clamp(Math.ceil((h / 2 + cardH * lente) / passo * cfg.porVolta), 2, 40);
    geo = { w, h, R, A, span, cardW, cardH, passo, P, metade, pool: metade * 2 + 1, centroX: compacto ? w / 2 : esq + livre / 2, centroY: h * (.5 + cfg.desceY) };
    dadosVagas = new Float32Array(geo.pool * 4);
    const dpr = Math.min(window.devicePixelRatio || 1, rend.dprMax, w * h > 2.2e6 ? 1.5 : 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    precisaDesenhar = true;
  };

  let inclX = INCLINACAO, inclZ = 0;
  const desenhar = (e) => {
    if (!geo) return;
    const { pool, metade, A } = geo;
    const y0 = Math.floor(e) - metade;
    for (let r = 0; r < pool; r++) {
      const c = y0 + mod(r - y0, pool);
      const i = mod(c, n);
      const src = itens[i].imagens[tela[i]] || itens[i].imagens[0];
      dadosVagas[r * 4] = (c - e) * A;
      dadosVagas[r * 4 + 1] = camadaDe.get(src) ?? 0;
      dadosVagas[r * 4 + 2] = clamp(metade - Math.abs(c - e), 0, 1);
      dadosVagas[r * 4 + 3] = 1 / itens[i].proporcao;
    }
    rend.desenhar(geo, dadosVagas, matrizInclinacao(inclX, inclZ), superficie, fundo);
    pintarTitulos(e);
  };

  /* Clique: projeta o centro de cada post de frente e vê qual está sob o cursor */
  const postSob = (x, y) => {
    if (!geo) return null;
    const { pool, metade, A, R, P, passo, cardW, cardH, centroX, centroY } = geo;
    const m = matrizInclinacao(inclX, inclZ);
    const y0 = Math.floor(atual) - metade;
    let melhor = null;
    for (let r = 0; r < pool; r++) {
      const c = y0 + mod(r - y0, pool);
      const a = (c - atual) * A;
      const p = aplicar(m, R * Math.sin(a), -passo * a / TAU, R * Math.cos(a));
      const nrm = aplicar(m, Math.sin(a), 0, Math.cos(a));
      if (nrm[0] * -p[0] + nrm[1] * -p[1] + nrm[2] * (P - p[2]) <= 0) continue;
      const w = (P - p[2]) / P;
      const sx = centroX + p[0] / w, sy = centroY - p[1] / w;
      const hc = cardH / itens[mod(c, n)].proporcao;
      if (Math.abs(x - sx) < cardW / 2 / w && Math.abs(y - sy) < hc / 2 / w * 1.15) {
        if (!melhor || p[2] > melhor.z) melhor = { c, z: p[2] };
      }
    }
    return melhor?.c ?? null;
  };

  /* Títulos: sete à vista, o mais perto da frente em destaque; os outros sobem e descem, menores e apagados */
  let ativoK = NaN;
  const pintarTitulos = (e) => {
    const K = Math.round(e);
    const vao = compacto ? 80 : VAO_TITULOS;
    for (let j = 0; j < titulos.length; j++) {
      const o = titulos[j];
      const v = K + j - 3;
      if (o.v !== v) {
        o.v = v;
        const it = itens[mod(v, n)];
        o.meta.textContent = it.nicho;
        o.nome.textContent = it.tipo;
        o.sub.textContent = it.sub;
        o.lista.textContent = "";
        for (const item of it.lista) el("li", "", o.lista).textContent = item;
      }
      const d = v - e;
      const ad = Math.abs(d);
      const ativo = v === K;
      if (o.ativo !== ativo) {
        o.ativo = ativo;
        o.t.classList.toggle("ativo", ativo);
      }
      if (compacto) {
        o.t.style.transform = `translate3d(-50%,${(d * vao * .45).toFixed(1)}px,0)`;
        o.t.style.opacity = clamp(1 - ad * 1.6, 0, 1).toFixed(2);
      } else {
        // o título da frente é mais alto (descrição e lista): os vizinhos abrem espaço para ele
        const y = d * vao + Math.sign(d) * Math.min(ad, 1) * ABRE_TITULOS;
        o.t.style.transform = `translate3d(0,${y.toFixed(1)}px,0) translateY(-50%) scale(${(1 - Math.min(ad, 1) * .28).toFixed(3)})`;
        o.t.style.opacity = clamp(1 - ad * .42, 0, 1).toFixed(2);
      }
      const perto = clamp(1 - ad * 1.6, 0, 1).toFixed(2);
      o.fundo.style.opacity = perto;
      o.sub.style.opacity = compacto ? "1" : perto;
      const sumido = !compacto && ad > .6;
      o.lista.style.opacity = perto;
      if (o.sumido !== sumido) { o.sumido = sumido; o.sub.style.display = o.lista.style.display = sumido ? "none" : ""; }
      const curto = !compacto && ad > .5;
      if (o.curto !== curto) { o.curto = curto; o.nome.style.whiteSpace = curto ? "nowrap" : ""; }
    }
    if (K !== ativoK) {
      // o carrossel que sai da frente volta para a capa; o que chega começa a contar de novo
      if (!Number.isNaN(ativoK)) tela[mod(ativoK, n)] = 0;
      ativoK = K;
      ultimaTroca = performance.now();
    }
  };

  /* Rolagem: o trilho manda na espiral. Posição e curso do trilho ficam guardados (medidos só no resize),
     para a rolagem não forçar o navegador a recalcular o layout. Parou no meio: assenta no post mais perto. */
  let trilhoTopo = 0, trilhoCurso = 1;
  const medirTrilho = () => {
    trilhoTopo = trilho.getBoundingClientRect().top + window.scrollY;
    trilhoCurso = Math.max(trilho.offsetHeight - window.innerHeight, 1);
  };
  const alvoDaRolagem = () => clamp((window.scrollY - trilhoTopo) / trilhoCurso, 0, 1) * (n - 1);
  const yDe = (i) => trilhoTopo + clamp(i, 0, n - 1) / (n - 1) * trilhoCurso;
  const irPara = (i, imediato = false) => {
    const y = yDe(i);
    if (lenis && !reduzido) lenis.scrollTo(y, imediato ? { immediate: true, force: true } : { duration: 1.1, force: true });
    else window.scrollTo({ top: y, behavior: imediato || reduzido ? "auto" : "smooth" });
  };

  let atual = 0, alvo = 0, vel = 0, assentar = 0;
  const arraste = { ativo: false, moveu: false, eixo: "x", x: 0, y: 0, inicio: 0, ultT: 0, ultV: 0, vel: 0 };
  const aoRolar = () => {
    alvo = alvoDaRolagem();
    acordar();
    window.clearTimeout(assentar);
    if (arraste.ativo) return;
    assentar = window.setTimeout(() => {
      const t = alvoDaRolagem();
      const perto = Math.round(t);
      if (t > 0 && t < n - 1 && Math.abs(t - perto) > .02) irPara(perto);
    }, ASSENTAR);
  };
  window.addEventListener("scroll", aoRolar, { passive: true });

  /* Inclinação que segue o mouse: a espiral vira um pouco na direção do cursor */
  let inclAlvoX = INCLINACAO, inclAlvoZ = 0;
  let rp = null;
  if (podeHover && !reduzido) {
    palco.addEventListener("pointerenter", () => { rp = palco.getBoundingClientRect(); });
    palco.addEventListener("pointermove", (e) => {
      rp ??= palco.getBoundingClientRect();
      inclAlvoX = INCLINACAO - ((e.clientY - rp.top) / rp.height - .5) * 7;
      inclAlvoZ = ((e.clientX - rp.left) / rp.width - .5) * 4;
      acordar();
    }, { passive: true });
    palco.addEventListener("pointerleave", () => {
      rp = null;
      inclAlvoX = INCLINACAO;
      inclAlvoZ = 0;
      acordar();
    });
  }

  /* Laço: mola criticamente amortecida até o alvo. Dorme quando tudo assenta; acorda com a rolagem, o mouse ou o
     relógio do carrossel. Fora da tela, não roda. */
  let quadro = 0, antes = 0, visivel = false, ultimaTroca = performance.now(), relogio = 0;
  const passoLaco = (agora) => {
    quadro = 0;
    const dtS = Math.min(.05, antes ? (agora - antes) / 1e3 : 1 / 60);
    antes = agora;
    let c = atual, v = vel;
    if (reduzido) { c = alvo; v = 0; }
    else {
      const w = arraste.ativo ? 22 : OMEGA;
      for (let t = dtS; t > 0; t -= 1 / 120) {
        const h = Math.min(t, 1 / 120);
        v += (w * w * (alvo - c) - 2 * w * v) * h;
        c += v * h;
      }
      if (Math.abs(alvo - c) < 5e-4 && Math.abs(v) < .002) { c = alvo; v = 0; }
    }
    vel = v;
    let mudou = c !== atual || precisaDesenhar;
    atual = c;
    const K = Math.round(atual);
    const ik = mod(K, n);
    const carrossel = !reduzido && itens[ik].imagens.length > 1 && Math.abs(atual - K) < .08;
    if (carrossel && agora - ultimaTroca > TROCA_TELA) {
      tela[ik] = (tela[ik] + 1) % itens[ik].imagens.length;
      ultimaTroca = agora;
      mudou = true;
    }
    const inclinando = Math.abs(inclAlvoX - inclX) > .01 || Math.abs(inclAlvoZ - inclZ) > .01;
    if (inclinando) {
      inclX += (inclAlvoX - inclX) * .08;
      inclZ += (inclAlvoZ - inclZ) * .08;
      mudou = true;
    }
    if (mudou) { precisaDesenhar = false; desenhar(atual); }
    if (visivel && (atual !== alvo || inclinando || arraste.ativo)) quadro = requestAnimationFrame(passoLaco);
    else {
      antes = 0;
      window.clearTimeout(relogio);
      if (visivel && carrossel) relogio = window.setTimeout(acordar, Math.max(16, TROCA_TELA - (agora - ultimaTroca) + 8));
    }
  };
  const acordar = () => {
    if (!quadro && visivel) quadro = requestAnimationFrame(passoLaco);
  };
  new IntersectionObserver(([en]) => {
    visivel = en.isIntersecting;
    if (visivel) pronto();
  }).observe(trilho);

  /* Arrastar: na horizontal (ou na vertical, com o mouse) gira a espiral; a página acompanha */
  palco.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const i = alvoDaRolagem();
    Object.assign(arraste, { ativo: true, moveu: false, x: e.clientX, y: e.clientY, inicio: i, ultT: performance.now(), ultV: i, vel: 0 });
  });
  palco.addEventListener("pointermove", (e) => {
    if (!arraste.ativo) return;
    const dx = e.clientX - arraste.x, dy = e.clientY - arraste.y;
    if (!arraste.moveu) {
      if (Math.hypot(dx, dy) < 6) return;
      arraste.eixo = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (arraste.eixo === "y" && e.pointerType !== "mouse") { arraste.ativo = false; return; }
      arraste.moveu = true;
      palco.setPointerCapture(e.pointerId);
      palco.classList.add("arrastando");
      lenis?.stop();
    }
    const delta = arraste.eixo === "x" ? -dx / (geo.cardW * 1.1) : -dy / (geo.cardH * 1.4);
    const i = clamp(arraste.inicio + delta, 0, n - 1);
    const agora = performance.now();
    arraste.vel = arraste.vel * .6 + (i - arraste.ultV) / Math.max(1, agora - arraste.ultT) * .4;
    arraste.ultT = agora;
    arraste.ultV = i;
    irPara(i, true);
  });
  const soltar = () => {
    if (!arraste.ativo) return;
    arraste.ativo = false;
    if (!arraste.moveu) return;
    palco.classList.remove("arrastando");
    lenis?.start();
    const impulso = performance.now() - arraste.ultT < 90 ? clamp(arraste.vel * 1e3, -24, 24) : 0;
    irPara(Math.round(arraste.ultV + impulso / OMEGA));
  };
  palco.addEventListener("pointerup", soltar);
  palco.addEventListener("pointercancel", soltar);

  palco.addEventListener("click", (e) => {
    if (arraste.moveu) { arraste.moveu = false; return; }
    const r = palco.getBoundingClientRect();
    const c = postSob(e.clientX - r.left, e.clientY - r.top);
    if (c === null) return;
    if (Math.round(atual) === c) abrir(mod(c, n));
    else irPara(mod(c, n));
  });

  /* Teclado no palco: setas andam um post, Enter abre */
  palco.addEventListener("keydown", (e) => {
    const k = Math.round(alvoDaRolagem());
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { if (k < n - 1) { e.preventDefault(); irPara(k + 1); } }
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { if (k > 0) { e.preventDefault(); irPara(k - 1); } }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(mod(k, n)); }
  });

  /* Tela cheia */
  const dialogo = el("dialog", "hx-ampliado", document.body);
  dialogo.setAttribute("aria-label", "Criativo em tela cheia");
  const quadroAmp = el("figure", "hx-amp-quadro", dialogo);
  const midia = el("div", "hx-amp-midia", quadroAmp);
  const legenda = el("figcaption", "hx-amp-legenda", quadroAmp);
  const seta = (classe, rotulo, d) => {
    const b = el("button", `hx-amp-botao ${classe}`, quadroAmp);
    b.type = "button";
    b.setAttribute("aria-label", rotulo);
    b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="${d}" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    return b;
  };
  const fechar = seta("hx-amp-fechar", "Fechar", "M6 6l12 12M18 6 6 18");
  const anterior = seta("hx-amp-anterior", "Tela anterior", "M20 12H5M10.5 6.5 5 12l5.5 5.5");
  const proxima = seta("hx-amp-proxima", "Próxima tela", "M4 12h15M13.5 6.5 19 12l-5.5 5.5");
  let ampItem = 0, ampTela = 0;
  const mostrar = () => {
    const it = itens[ampItem];
    midia.textContent = "";
    midia.style.setProperty("--prop", String(it.proporcao));
    const img = el("img", "", midia);
    img.src = it.imagens[ampTela];
    img.alt = `${it.tipo}: ${it.nicho}`;
    const varias = it.imagens.length > 1;
    anterior.hidden = proxima.hidden = !varias;
    anterior.disabled = ampTela === 0;
    proxima.disabled = ampTela === it.imagens.length - 1;
    legenda.textContent = "";
    el("strong", "", legenda).textContent = it.tipo;
    el("span", "", legenda).textContent = it.nicho;
    if (it.link) {
      const a = el("a", "botao botao-primario hx-amp-link", legenda);
      a.href = it.link;
      a.target = "_blank";
      a.rel = "noopener";
      a.innerHTML = 'Abrir o site <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    }
  };
  const abrir = (i) => {
    ampItem = i;
    ampTela = itens[i].imagens.length > 1 ? tela[i] : 0;
    mostrar();
    lenis?.stop();
    dialogo.showModal();
  };
  anterior.addEventListener("click", () => { ampTela = Math.max(0, ampTela - 1); mostrar(); });
  proxima.addEventListener("click", () => { ampTela = Math.min(itens[ampItem].imagens.length - 1, ampTela + 1); mostrar(); });
  fechar.addEventListener("click", () => dialogo.close());
  dialogo.addEventListener("click", (e) => { if (e.target === dialogo) dialogo.close(); });
  dialogo.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" && !proxima.hidden) proxima.click();
    if (e.key === "ArrowLeft" && !anterior.hidden) anterior.click();
  });
  dialogo.addEventListener("close", () => {
    midia.textContent = "";
    lenis?.start();
  });
  // a lista de origem continua acessível a leitores de tela e abre o mesmo post
  botoes.forEach((b, i) => {
    b.tabIndex = -1;
    b.addEventListener("click", () => abrir(i));
  });

  // o trilho ganha altura com a classe: depois disso a página mudou de tamanho
  trilho.style.setProperty("--passos", String(n));
  trilho.classList.add("pronta");
  lenis?.resize();
  medir();
  medirTrilho();
  new ResizeObserver(() => { medir(); medirTrilho(); aoRolar(); }).observe(palco);
  new ResizeObserver(() => { medirTrilho(); alvo = alvoDaRolagem(); acordar(); }).observe(document.body);
  atual = alvo = alvoDaRolagem();
  desenhar(atual);
}

export function iniciarHelices(lenis, reduzido, podeHover) {
  document.querySelectorAll("[data-helice]").forEach((el) => {
    // um erro aqui não pode derrubar o resto da página: a grade de posts continua lá
    try { iniciarHelice(el, lenis, reduzido, podeHover); }
    catch (e) { console.error("Hélice de criativos:", e); }
  });
}
