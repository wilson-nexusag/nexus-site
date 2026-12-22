/* Carrossel de criativos da Início: fita curva em WebGL2.
   Os criativos (quadrados) correm numa faixa que ondula em profundidade sobre um piso quadriculado. A rolagem é
   física: arrastar com inércia, rodinha horizontal, setas do teclado; quanto mais rápido, mais a fita enverga e as
   cores se separam. Hover afunda o criativo onde está o mouse, inclina, acende e espalha uma onda; nos carrosséis a
   tela seguinte se abre a partir do mouse. O clique amplia (caixa de ampliação). Sem WebGL2 a lista do HTML aparece
   como faixa com rolagem lateral, e a caixa de ampliação continua funcionando. */

const DERIVA = 52; // px/s que a fita anda sozinha (para quando o mouse está em cima)
const ATRITO = 2.1;
const FOV = (48 * Math.PI) / 180;

/* ---------- matemática ---------- */
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
const aproximar = (de, para, taxa, dt) => para + (de - para) * Math.exp(-taxa * dt);
const embrulhar = (v, t) => v - t * Math.round(v / t);
const suave = (a, b, v) => {
  const t = limitar((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function perspectiva(fov, asp, perto, longe) {
  const f = 1 / Math.tan(fov / 2);
  const m = new Float32Array(16);
  m[0] = f / asp;
  m[5] = f;
  m[10] = (longe + perto) / (perto - longe);
  m[11] = -1;
  m[14] = (2 * longe * perto) / (perto - longe);
  return m;
}
function olhar(ex, ey, ez) {
  // câmera em (ex, ey, ez) olhando para a origem, com o "para cima" em +y
  let zx = ex, zy = ey, zz = ez;
  const zl = Math.hypot(zx, zy, zz) || 1;
  zx /= zl; zy /= zl; zz /= zl;
  let xx = zz, xy = 0, xz = -zx; // cima × z
  const xl = Math.hypot(xx, xz) || 1;
  xx /= xl; xz /= xl;
  const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
  const m = new Float32Array(16);
  m[0] = xx; m[4] = xy; m[8] = xz;
  m[1] = yx; m[5] = yy; m[9] = yz;
  m[2] = zx; m[6] = zy; m[10] = zz;
  m[12] = -(xx * ex + xy * ey + xz * ez);
  m[13] = -(yx * ex + yy * ey + yz * ez);
  m[14] = -(zx * ex + zy * ey + zz * ez);
  m[15] = 1;
  return m;
}
function multiplicar(a, b) {
  const m = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      m[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return m;
}
/** Modelo do cartão: posição, inclinação em x e em y, largura e altura. */
function modelo(m, cx, cy, ax, ay, w, h) {
  const ca = Math.cos(ax), sa = Math.sin(ax), cb = Math.cos(ay), sb = Math.sin(ay);
  m[0] = cb * w; m[1] = sa * sb * w; m[2] = -ca * sb * w; m[3] = 0;
  m[4] = 0; m[5] = ca * h; m[6] = sa * h; m[7] = 0;
  m[8] = sb; m[9] = -sa * cb; m[10] = ca * cb; m[11] = 0;
  m[12] = cx; m[13] = cy; m[14] = 0; m[15] = 1;
}

/* ---------- shaders ---------- */
// A forma da fita: uma onda em S em profundidade, inclinação leve, o lado direito recuando e, com velocidade,
// as pontas enrolando e o lado de trás levantando. A mesma conta existe em JS (fita()) para saber onde o mouse está.
const FITA_GLSL = `
uniform float uMeia, uFundo, uRecuo, uEnrola, uSobe;
vec3 fita(vec3 w){
  float n = w.x / uMeia;
  float s = n - 0.12;
  float g = exp(-s * s * 1.1);
  float giro = -0.11 * cos(2.4 * s) * g + uEnrola * smoothstep(0.3, 0.95, abs(n)) * sign(n);
  float c = cos(giro), si = sin(giro);
  w.yz = vec2(c * w.y - si * w.z, si * w.y + c * w.z);
  w.z -= uFundo * sin(2.4 * s) * g;
  w.z -= uRecuo * tanh(1.6 * n) / tanh(1.6);
  w.y += 0.03 * w.x;
  float atras = 1.0 / (1.0 + exp(6.0 * (n + 0.35)));
  w.y += uSobe * atras;
  w.z += 2.0 * uSobe * atras;
  return w;
}`;

const VERT_CARTAO = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPos;
uniform mat4 uModelo, uCamera;
uniform vec2 uFoco;
uniform float uLado, uHover, uOnda, uRelogio, uFlex, uTempo, uSemente;
out vec2 vUv;
${FITA_GLSL}
void main(){
  vUv = aPos + 0.5;
  float r = length(vUv - uFoco);
  float afunda = -uHover * exp(-r * r * 2.5) * 0.035;
  float onda = cos(r * 28.0 - uRelogio * 7.0) * exp(-r * 2.4) * 0.018 * uOnda * uHover;
  // com velocidade o criativo flexiona como papel: as bordas ondulam e o meio estufa
  vec2 q = aPos;
  float bx = aPos.x * 2.0, by = aPos.y * 2.0;
  q.y += uFlex * 0.05 * sin(aPos.x * 6.5 + uTempo * 2.6 + uSemente) * by;
  q.x += uFlex * 0.035 * sin(aPos.y * 5.5 + uTempo * 2.2 + uSemente * 1.3) * bx;
  float estufa = uFlex * 0.07 * (1.0 - bx * bx) * (0.6 + 0.4 * sin(uTempo * 1.8 + uSemente));
  vec4 w = uModelo * vec4(q, (afunda + onda + estufa) * uLado, 1.0);
  gl_Position = uCamera * vec4(fita(w.xyz), 1.0);
}`;

const FRAG_CARTAO = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex, uVerso;
uniform vec2 uFoco;
uniform float uOpacidade, uCanto, uHover, uOnda, uRelogio, uSepara, uRevela, uFase;
out vec4 cor;
vec2 dentro(vec2 t){ return clamp(t, vec2(0.002), vec2(0.998)); }
void main(){
  vec2 d = vUv - uFoco;
  float r = length(d);
  vec2 fora = d / max(r, 0.001);
  float onda = cos(r * 28.0 - uRelogio * 7.0) * exp(-r * 2.4) * uHover * uOnda;
  vec2 uv = dentro(vUv + fora * onda * 0.012);
  vec4 c = texture(uTex, uv);
  if (uSepara > 0.0004) {
    // a separação de cores cresce do centro para as bordas do criativo
    float borda = max(abs(vUv.x - 0.5), abs(vUv.y - 0.5)) * 2.0;
    float sep = uSepara * (0.3 + 1.5 * borda * borda);
    c.r = texture(uTex, dentro(uv + vec2(sep, 0.0))).r;
    c.b = texture(uTex, dentro(uv - vec2(sep, 0.0))).b;
  }
  if (uRevela > 0.5 && uFase > 0.0) {
    // a tela seguinte do carrossel se abre num círculo a partir do mouse, com a borda ondulando
    float a = atan(d.y, d.x);
    float q = smoothstep(0.0, 1.0, uFase);
    float raio = mix(-0.08, 1.6, q) + 0.03 * sin(5.0 * a + 6.0 * uFase) * (1.0 - q);
    float borda = exp(-pow((r - raio) * 12.0, 2.0)) * (1.0 - q);
    vec4 b = texture(uVerso, dentro(vUv - fora * borda * 0.03));
    c = mix(c, b, 1.0 - smoothstep(raio - 0.025, raio + 0.025, r));
    c.rgb += borda * 0.12;
  }
  c.rgb += uHover * 0.15 * exp(-r * r * 14.0);
  vec2 k = abs(vUv - 0.5) - (0.5 - uCanto);
  float dist = length(max(k, 0.0)) + min(max(k.x, k.y), 0.0) - uCanto;
  float alfa = uOpacidade * clamp(0.5 - dist / max(fwidth(dist), 1e-4), 0.0, 1.0);
  if (alfa < 0.01) discard;
  cor = vec4(c.rgb * alfa, alfa);
}`;

const VERT_PISO = `#version 300 es
layout(location = 0) in vec2 aPos;
uniform mat4 uCamera;
uniform float uLargura, uPerto, uLonge, uAltura;
out vec3 vMundo;
void main(){
  vMundo = vec3(aPos.x * uLargura, uAltura, mix(uPerto, uLonge, aPos.y + 0.5));
  gl_Position = uCamera * vec4(vMundo, 1.0);
}`;

const FRAG_PISO = `#version 300 es
precision highp float;
in vec3 vMundo;
uniform vec2 uCelula;
uniform float uPerto, uLonge, uLargura, uOpacidade;
uniform vec4 uTinta;
out vec4 cor;
void main(){
  vec2 g = vMundo.xz / uCelula;
  vec2 f = abs(fract(g - 0.5) - 0.5) / max(fwidth(g), vec2(1e-4));
  float linha = 1.0 - min(min(f.x, f.y), 1.0);
  float p = (uPerto - vMundo.z) / (uPerto - uLonge);
  float some = smoothstep(0.0, 0.05, p) * (1.0 - smoothstep(0.12, 0.8, p)) * (1.0 - smoothstep(0.3, 0.5, abs(vMundo.x) / uLargura));
  float a = uTinta.a * linha * some * uOpacidade;
  cor = vec4(uTinta.rgb * a, a);
}`;

function compilar(gl, vs, fs) {
  const sh = (tipo, src) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link");
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(p, i);
    u[info.name] = gl.getUniformLocation(p, info.name);
  }
  return { p, u };
}
/** Malha de nx por ny quadrados em [-0.5, 0.5]². */
function malha(gl, nx, ny) {
  const v = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(i / nx - 0.5, j / ny - 0.5);
  const idx = [];
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i;
      idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1);
    }
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { vao, n: idx.length };
}
function textura(gl) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([40, 38, 36, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function enviar(gl, t, fonte, mipmap) {
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fonte);
  } catch {
    return;
  }
  if (mipmap) {
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  } else {
    // quadro de vídeo: sem mipmaps (os do pôster, de outro tamanho, deixariam a textura incompleta e preta)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  }
}
const imagem = (src) =>
  new Promise((ok) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => ok(img);
    img.onerror = () => ok(null);
    img.src = src;
  });

/* ---------- a fita ---------- */
function iniciarFita(raiz, botoes, reduzido) {
  const canvas = raiz.querySelector("[data-tela]");
  const fitaEl = raiz.querySelector(".cc-fita");
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return false;
  let cartao, piso;
  try {
    cartao = compilar(gl, VERT_CARTAO, FRAG_CARTAO);
    piso = compilar(gl, VERT_PISO, FRAG_PISO);
  } catch {
    return false;
  }
  const geoCartao = malha(gl, 24, 24);
  const geoPiso = malha(gl, 1, 1);

  const legenda = raiz.querySelector(".cc-legenda");
  const legNicho = raiz.querySelector("[data-legenda-nicho]");
  const legTipo = raiz.querySelector("[data-legenda-tipo]");

  // um "deck" por criativo; a fita repete os decks quantas vezes for preciso para cobrir a tela
  const decks = botoes.map((b) => ({
    botao: b,
    frente: textura(gl),
    verso: textura(gl),
    revela: false,
    video: null,
    nicho: b.dataset.nicho || "",
    tipo: b.dataset.tipo || "",
  }));
  decks.forEach((d) => {
    const telas = JSON.parse(d.botao.dataset.imagens || "[]");
    imagem(telas[0]).then((img) => img && enviar(gl, d.frente, img, true));
    if (d.botao.dataset.revela && !reduzido)
      imagem(d.botao.dataset.revela).then((img) => {
        if (!img) return;
        enviar(gl, d.verso, img, true);
        d.revela = true;
      });
    if (d.botao.dataset.video) {
      const v = document.createElement("video");
      Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "auto" });
      v.setAttribute("playsinline", "");
      v.src = d.botao.dataset.video;
      d.video = v;
    }
  });

  /* medidas */
  let W = 1, H = 1, dpr = 1, lado = 300, gap = 14, distancia = 1, total = 1;
  let slots = [];
  let tinta = [1, 1, 1, 0.08];
  const lerTinta = () => {
    const rgb = getComputedStyle(raiz).getPropertyValue("--tinta-rgb").trim().split(/\s+/).map(Number);
    if (rgb.length === 3 && rgb.every((n) => !Number.isNaN(n))) tinta = [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, 0.09];
  };
  const medir = () => {
    const r = fitaEl.getBoundingClientRect();
    W = Math.max(1, r.width);
    H = Math.max(1, r.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    lado = Math.min(H * (W < 700 ? 0.5 : 0.52), 420);
    gap = Math.max(10, lado * 0.045);
    distancia = H / 2 / Math.tan(FOV / 2);
    const passo = lado + gap;
    const copias = Math.max(1, Math.ceil((W * 2.8 + lado * 2) / (passo * decks.length)));
    const antigos = slots;
    slots = [];
    for (let c = 0; c < copias; c++)
      decks.forEach((_, k) => {
        const i = slots.length;
        const a = antigos[i];
        slots.push({
          deck: k,
          base: i * passo,
          hover: a ? a.hover : 0,
          fase: a ? a.fase : 0,
          relogio: a ? a.relogio : 0,
          fu: 0.5,
          fv: 0.5,
          ordem: a ? a.ordem : 0,
          caixa: [0, 0, 0, 0],
          x: 0,
        });
      });
    total = slots.length * passo;
    lerTinta();
    pedir();
  };

  /* estado da física */
  const mov = { pos: 0, vel: 0, alvo: null, rigidez: 60 };
  const curva = { valor: 0, vel: 0 };
  const cam = { x: 0, y: 0 };
  const mouse = { x: 0, y: 0, dentro: false };
  const arraste = { on: false, x0: 0, pos0: 0, ultX: 0, ultT: 0, arremesso: 0, moveu: false };
  let sobre = null;
  let deckCentro = -1;

  const posicionarInicio = () => {
    // o primeiro criativo começa a um terço da largura (no celular, no centro)
    mov.pos = W < 700 ? 0 : -W * 0.17;
    mov.vel = 0;
    mov.alvo = null;
  };

  /* entrada: os criativos sobem do piso um depois do outro */
  const entrada = { relogio: 0, fim: 0, ativa: false };
  const DUR = 1.1, ESCALONA = 0.08, ATRASO = 0.1;
  const comecarEntrada = () => {
    if (reduzido) return;
    const vis = slots.filter((s) => Math.abs(s.x) < W * 0.75).sort((a, b) => a.x - b.x);
    slots.forEach((s) => (s.ordem = vis.length));
    vis.forEach((s, i) => (s.ordem = i));
    entrada.relogio = 0;
    entrada.fim = ATRASO + vis.length * ESCALONA + DUR;
    entrada.ativa = true;
  };
  const progressoEntrada = (s) => {
    if (!entrada.ativa) return 1;
    return limitar((entrada.relogio - ATRASO - s.ordem * ESCALONA) / DUR, 0, 1);
  };

  /* a mesma fita do shader, em JS, para projetar os cartões na tela */
  let camera = new Float32Array(16);
  let forma = { meia: 1, fundo: 0, recuo: 0, enrola: 0, sobe: 0 };
  const fita = (x, y, z) => {
    const f = forma;
    const n = x / f.meia;
    const s = n - 0.12;
    const g = Math.exp(-s * s * 1.1);
    const giro = -0.11 * Math.cos(2.4 * s) * g + f.enrola * suave(0.3, 0.95, Math.abs(n)) * Math.sign(n);
    const c = Math.cos(giro), si = Math.sin(giro);
    let yy = c * y - si * z;
    let zz = si * y + c * z;
    zz -= f.fundo * Math.sin(2.4 * s) * g;
    zz -= (f.recuo * Math.tanh(1.6 * n)) / Math.tanh(1.6);
    yy += 0.03 * x;
    const atras = 1 / (1 + Math.exp(6 * (n + 0.35)));
    yy += f.sobe * atras;
    zz += 2 * f.sobe * atras;
    return [x, yy, zz];
  };
  const projetar = (x, y, z) => {
    const m = camera;
    const w = m[3] * x + m[7] * y + m[11] * z + m[15];
    const px = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w;
    const py = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w;
    return [((px + 1) / 2) * W, ((1 - py) / 2) * H];
  };
  const medirCaixa = (s) => {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i <= 4; i++)
      for (let j = 0; j <= 3; j++) {
        const [a, b] = projetar(...fita(s.x + (i / 4 - 0.5) * lado, (j / 3 - 0.5) * lado, 0));
        x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b);
      }
    s.caixa = [x0, y0, x1, y1];
  };
  const acharEm = (x, y) => {
    let melhor = null, d = 1e9;
    for (const s of slots) {
      const [x0, y0, x1, y1] = s.caixa;
      if (x < x0 || x > x1 || y < y0 || y > y1) continue;
      const dd = Math.abs(x - (x0 + x1) / 2);
      if (dd < d) { d = dd; melhor = s; }
    }
    return melhor;
  };

  /* física: mola até o alvo (arraste, teclado) ou inércia com atrito */
  const fisica = (dt) => {
    const n = Math.max(1, Math.ceil(dt / (1 / 240)));
    const h = dt / n;
    for (let i = 0; i < n; i++) {
      if (mov.alvo !== null) {
        if (reduzido && !arraste.on) {
          mov.pos = mov.alvo;
          mov.vel = 0;
        } else {
          const k = mov.rigidez;
          mov.vel += (k * (mov.alvo - mov.pos) - 2 * Math.sqrt(k) * mov.vel) * h;
          mov.pos += mov.vel * h;
        }
      } else {
        mov.pos += mov.vel * h;
        mov.vel *= Math.exp(-ATRITO * h);
      }
    }
    if (mov.alvo !== null && !arraste.on && Math.abs(mov.alvo - mov.pos) < 0.25 && Math.abs(mov.vel) < 2) {
      mov.pos = mov.alvo;
      mov.vel = 0;
      mov.alvo = null;
    }
    if (mov.alvo === null && Math.abs(mov.vel) < 2.5) mov.vel = 0;
    if (Math.abs(mov.pos) > total * 2) {
      const k = mov.pos - embrulhar(mov.pos, total);
      mov.pos -= k;
      if (mov.alvo !== null) mov.alvo -= k;
      arraste.pos0 -= k;
    }
    // a fita enverga com a velocidade (mola própria, para balançar um pouco ao parar)
    const alvoCurva = reduzido ? 0 : Math.tanh((mov.vel + derivaAtual) / 1100);
    for (let i = 0; i < n; i++) {
      curva.vel += (70 * (alvoCurva - curva.valor) - 13 * curva.vel) * h;
      curva.valor += curva.vel * h;
    }
  };

  /* desenho */
  const mCartao = new Float32Array(16);
  const desenhar = () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const geral = entrada.ativa ? limitar((entrada.relogio - ATRASO) / DUR, 0, 1) : 1;

    // piso
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);
    gl.useProgram(piso.p);
    let u = piso.u;
    const perto = distancia * 0.6, longe = -H * 4.5;
    gl.uniformMatrix4fv(u.uCamera, false, camera);
    gl.uniform1f(u.uLargura, W * 4);
    gl.uniform1f(u.uPerto, perto);
    gl.uniform1f(u.uLonge, longe);
    gl.uniform1f(u.uAltura, -lado / 2 - H * 0.04);
    gl.uniform2f(u.uCelula, W / 15, H / 6);
    gl.uniform1f(u.uOpacidade, geral);
    gl.uniform4fv(u.uTinta, tinta);
    gl.bindVertexArray(geoPiso.vao);
    gl.drawElements(gl.TRIANGLES, geoPiso.n, gl.UNSIGNED_SHORT, 0);

    // cartões
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.useProgram(cartao.p);
    u = cartao.u;
    gl.uniformMatrix4fv(u.uCamera, false, camera);
    gl.uniform1f(u.uMeia, forma.meia);
    gl.uniform1f(u.uFundo, forma.fundo);
    gl.uniform1f(u.uRecuo, forma.recuo);
    gl.uniform1f(u.uEnrola, forma.enrola);
    gl.uniform1f(u.uSobe, forma.sobe);
    gl.uniform1f(u.uLado, lado);
    gl.uniform1f(u.uCanto, 18 / lado);
    gl.uniform1f(u.uOnda, reduzido ? 0 : 1);
    gl.uniform1f(u.uSepara, reduzido ? 0 : Math.abs(curva.valor) * 0.011);
    gl.uniform1f(u.uFlex, reduzido ? 0 : Math.min(1, Math.abs(curva.valor) * 1.6));
    gl.uniform1f(u.uTempo, tempo);
    gl.uniform1i(u.uTex, 0);
    gl.uniform1i(u.uVerso, 1);
    gl.bindVertexArray(geoCartao.vao);
    for (const d of decks)
      if (d.video && !d.video.paused && d.video.readyState >= 2) enviar(gl, d.frente, d.video, false);
    const inclina = reduzido ? 0 : 0.09;
    for (const s of slots) {
      if (Math.abs(s.x) > W * 1.25) continue;
      const d = decks[s.deck];
      const t = progressoEntrada(s);
      const e = 1 - (1 - t) ** 4;
      let dy = 0, rx = 0, esc = 1, op = t * t * (3 - 2 * t);
      if (t < 1) {
        dy = -(1 - e) * lado * 0.7;
        rx = (1 - e) * 0.75;
        esc = 0.88 + 0.12 * e;
        op = limitar(t * 2.2, 0, 1);
      }
      modelo(mCartao, s.x, dy, -(s.fv - 0.5) * inclina * s.hover + rx, (s.fu - 0.5) * inclina * s.hover, lado * esc, lado * esc);
      gl.uniformMatrix4fv(u.uModelo, false, mCartao);
      gl.uniform2f(u.uFoco, s.fu, s.fv);
      gl.uniform1f(u.uOpacidade, op);
      gl.uniform1f(u.uHover, s.hover);
      gl.uniform1f(u.uRelogio, s.relogio);
      gl.uniform1f(u.uSemente, s.deck * 1.7);
      gl.uniform1f(u.uRevela, d.revela ? 1 : 0);
      gl.uniform1f(u.uFase, s.fase);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, d.frente);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, d.revela ? d.verso : d.frente);
      gl.drawElements(gl.TRIANGLES, geoCartao.n, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindVertexArray(null);
  };

  /* legenda: nicho e formato do criativo mais perto do centro */
  let trocaTimer = 0;
  const atualizarLegenda = () => {
    let melhor = null, d = 1e9;
    for (const s of slots) {
      const dd = Math.abs((s.caixa[0] + s.caixa[2]) / 2 - W / 2);
      if (dd < d) { d = dd; melhor = s; }
    }
    if (!melhor || melhor.deck === deckCentro) return;
    deckCentro = melhor.deck;
    const dk = decks[deckCentro];
    clearTimeout(trocaTimer);
    legenda.classList.add("trocando");
    trocaTimer = setTimeout(() => {
      legNicho.textContent = dk.nicho;
      legTipo.textContent = dk.tipo;
      legenda.classList.remove("trocando");
    }, reduzido ? 0 : 180);
  };

  /* laço */
  let visivel = false, quadro = 0, antes = 0, perdido = false, tempo = 0, derivaAtual = 0;
  const quadroFn = (agora) => {
    quadro = 0;
    if (!visivel || document.hidden || perdido) return;
    const dt = limitar((agora - (antes || agora - 16.7)) / 1000, 1 / 240, 1 / 20);
    antes = agora;
    if (entrada.ativa) {
      entrada.relogio += dt;
      if (entrada.relogio >= entrada.fim) entrada.ativa = false;
    }
    tempo += dt;
    // a deriva conta como velocidade para a fita: ela anda já um pouco envergada
    derivaAtual = aproximar(derivaAtual, !reduzido && !arraste.on && mov.alvo === null && !sobre ? -DERIVA * 3 : 0, 3, dt);
    if (!reduzido && !arraste.on && mov.alvo === null && !sobre) mov.pos -= DERIVA * dt;
    fisica(dt);

    // câmera acompanha o mouse de leve
    const ax = mouse.dentro && !reduzido ? (mouse.x / W - 0.5) * 0.1 * H : 0;
    const ay = mouse.dentro && !reduzido ? -(mouse.y / H - 0.5) * 0.045 * H : 0;
    cam.x = aproximar(cam.x, ax, 4, dt);
    cam.y = aproximar(cam.y, ay, 4, dt);
    camera = multiplicar(perspectiva(FOV, W / H, distancia * 0.02, distancia * 30), olhar(cam.x, cam.y, distancia));

    const b = reduzido ? 0 : curva.valor;
    const meia = W / 2;
    forma = {
      meia,
      fundo: meia * 0.14 * (1 + 1.1 * Math.abs(b)),
      recuo: meia * (0.05 + 0.09 * b),
      // as pontas da fita já ficam enroladas paradas; com velocidade enrolam bem mais
      enrola: 0.2 + 0.95 * b,
      sobe: meia * 0.05 * b,
    };
    for (const s of slots) {
      s.x = embrulhar(s.base + mov.pos, total);
      medirCaixa(s);
    }
    sobre = arraste.on || !mouse.dentro ? null : acharEm(mouse.x, mouse.y);
    for (const s of slots) {
      const alvo = s === sobre ? 1 : 0;
      s.hover = aproximar(s.hover, alvo, alvo ? 12 : 10, dt);
      if (Math.abs(s.hover - alvo) < 0.001) s.hover = alvo;
      s.relogio = s.hover > 0 ? s.relogio + dt : 0;
      if (decks[s.deck].revela) s.fase = limitar(s.fase + (s === sobre ? dt / 1.4 : -dt / 0.75), 0, 1);
      if (s === sobre) {
        const [x0, y0, x1, y1] = s.caixa;
        s.fu = aproximar(s.fu, limitar((mouse.x - x0) / Math.max(1, x1 - x0), 0.08, 0.92), 10, dt);
        s.fv = aproximar(s.fv, limitar(1 - (mouse.y - y0) / Math.max(1, y1 - y0), 0.1, 0.9), 10, dt);
      }
    }
    if (!arraste.on) {
      canvas.classList.toggle("sobre", !!sobre);
    }
    desenhar();
    atualizarLegenda();
    pedir();
  };
  const pedir = () => {
    if (!quadro && visivel && !document.hidden && !perdido) quadro = requestAnimationFrame(quadroFn);
  };
  const videos = (tocar) =>
    decks.forEach((d) => {
      if (!d.video) return;
      if (tocar && !reduzido) d.video.play().catch(() => {});
      else d.video.pause();
    });

  new IntersectionObserver(
    ([e]) => {
      const antesVisivel = visivel;
      visivel = e.isIntersecting;
      videos(visivel);
      if (visivel && !antesVisivel) {
        antes = 0;
        if (!entrada.jaFoi) {
          entrada.jaFoi = true;
          for (const s of slots) s.x = embrulhar(s.base + mov.pos, total);
          comecarEntrada();
        }
        pedir();
      }
    },
    { rootMargin: "80px 0px" }
  ).observe(fitaEl);
  document.addEventListener("visibilitychange", () => {
    videos(visivel && !document.hidden);
    antes = 0;
    pedir();
  });
  new ResizeObserver(() => {
    const primeiro = slots.length ? embrulhar(slots[0].base + mov.pos, total) / W : null;
    medir();
    if (primeiro === null) posicionarInicio();
    else mov.pos = primeiro * W - slots[0].base;
  }).observe(fitaEl);
  new MutationObserver(lerTinta).observe(document.documentElement, { attributes: true, attributeFilter: ["data-tema"] });
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    perdido = true;
    videos(false);
    raiz.classList.remove("gl");
  });

  /* ponteiro: arrastar, arremessar, clicar */
  const ponto = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  canvas.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const [x, y] = ponto(e);
    Object.assign(arraste, { on: true, moveu: false, x0: x, ultX: x, pos0: mov.pos, ultT: performance.now(), arremesso: 0 });
    Object.assign(mouse, { x, y, dentro: true });
    mov.alvo = mov.pos;
    mov.rigidez = 900;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    canvas.classList.add("arrastando");
    pedir();
  });
  canvas.addEventListener("pointermove", (e) => {
    const [x, y] = ponto(e);
    Object.assign(mouse, { x, y, dentro: true });
    if (arraste.on) {
      if (Math.abs(x - arraste.x0) > 5) arraste.moveu = true;
      mov.alvo = arraste.pos0 + (x - arraste.x0);
      const agora = performance.now();
      const v = ((x - arraste.ultX) / Math.max(1, agora - arraste.ultT)) * 1000;
      arraste.arremesso = arraste.arremesso * 0.6 + v * 0.4;
      arraste.ultX = x;
      arraste.ultT = agora;
    }
    pedir();
  });
  const soltar = (e) => {
    if (!arraste.on) return;
    arraste.on = false;
    canvas.classList.remove("arrastando");
    try { canvas.releasePointerCapture(e.pointerId); } catch {}
    const parado = performance.now() - arraste.ultT > 90;
    mov.alvo = null;
    if (arraste.moveu) {
      mov.vel = reduzido || parado ? 0 : limitar(arraste.arremesso, -4000, 4000);
    } else if (e.type === "pointerup") {
      mov.vel = 0;
      const s = acharEm(...ponto(e));
      if (s) decks[s.deck].botao.click();
    }
    pedir();
  };
  canvas.addEventListener("pointerup", soltar);
  canvas.addEventListener("pointercancel", soltar);
  canvas.addEventListener("pointerleave", () => {
    mouse.dentro = false;
    pedir();
  });
  // só o gesto horizontal (ou Shift + rodinha) mexe na fita; a rolagem vertical continua sendo da página
  canvas.addEventListener(
    "wheel",
    (e) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!d) return;
      e.preventDefault();
      const fator = e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? H : 1;
      mov.alvo = null;
      if (reduzido) mov.pos -= d * fator;
      else mov.vel = limitar(mov.vel - d * fator * 9, -3200, 3200);
      pedir();
    },
    { passive: false }
  );

  /* teclado: os botões da lista recebem o foco; o foco centraliza o criativo e as setas passam de um para outro */
  const centralizar = (k) => {
    let melhor = null, d = 1e9;
    for (const s of slots) {
      if (s.deck !== k) continue;
      const x = embrulhar(s.base + mov.pos, total);
      if (Math.abs(x) < d) { d = Math.abs(x); melhor = x; }
    }
    if (melhor === null) return;
    mov.alvo = mov.pos - melhor;
    mov.vel = 0;
    mov.rigidez = 60;
    pedir();
  };
  botoes.forEach((b, k) => {
    b.addEventListener("focus", () => centralizar(k));
    b.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const prox = (k + (e.key === "ArrowRight" ? 1 : -1) + botoes.length) % botoes.length;
      botoes[prox].focus();
    });
  });

  medir();
  posicionarInicio();
  raiz.classList.add("gl");
  return true;
}

/* ---------- caixa de ampliação ---------- */
function iniciarCaixa(raiz, botoes, lenis) {
  const caixa = raiz.querySelector("[data-caixa]");
  const palco = caixa.querySelector("[data-palco]");
  const nav = caixa.querySelector("[data-caixa-nav]");
  const contador = caixa.querySelector("[data-contador]");
  let telas = [];
  let atual = 0;
  const mostrarTela = () => {
    const img = document.createElement("img");
    img.src = telas[atual];
    img.alt = `Tela ${atual + 1} de ${telas.length}`;
    palco.replaceChildren(img);
    contador.textContent = `${atual + 1} de ${telas.length}`;
  };
  botoes.forEach((botao) => {
    botao.addEventListener("click", () => {
      telas = JSON.parse(botao.dataset.imagens || "[]");
      atual = 0;
      caixa.querySelector("[data-caixa-nicho]").textContent = botao.dataset.nicho || "";
      caixa.querySelector("[data-caixa-tipo]").textContent = botao.dataset.tipo || "";
      if (botao.dataset.video) {
        const v = document.createElement("video");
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
  const ir = (passo) => {
    if (telas.length < 2) return;
    atual = (atual + passo + telas.length) % telas.length;
    mostrarTela();
  };
  caixa.querySelector("[data-anterior]").addEventListener("click", () => ir(-1));
  caixa.querySelector("[data-proxima]").addEventListener("click", () => ir(1));
  caixa.querySelector("[data-fechar]").addEventListener("click", () => caixa.close());
  caixa.addEventListener("click", (e) => {
    if (e.target === caixa) caixa.close();
  });
  caixa.addEventListener("keydown", (e) => {
    if (nav.hidden) return;
    if (e.key === "ArrowRight") ir(1);
    if (e.key === "ArrowLeft") ir(-1);
  });
  caixa.addEventListener("close", () => {
    palco.replaceChildren();
    lenis?.start();
  });
}

export function iniciarCarrosselCriativos(lenis, reduzido) {
  document.querySelectorAll("[data-carrossel-criativos]").forEach((raiz) => {
    const botoes = [...raiz.querySelectorAll(".cc-quadro")];
    iniciarCaixa(raiz, botoes, lenis);
    iniciarFita(raiz, botoes, reduzido);
  });
}
