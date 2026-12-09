// Fundos animados em WebGL. Um único shader atende a capa, os topos das páginas e as chamadas.
//
// Modo "contornos" (capa e topos): curvas de nível de um campo que se move devagar, como um mapa
// de dados. Quatro fontes de cor giram em volta de um centro na mesma posição dos pontos do símbolo
// (roxo em cima, laranja à direita, verde embaixo, lilás à esquerda) e tingem as linhas por onde passam.
// O cursor empurra o campo e as curvas se dobram em volta dele.
//
// Modo "malha" (chamadas): as quatro cores da marca se misturam num degradê vivo sobre o navy,
// com as curvas de nível bem fracas por cima. Fica sempre escuro, nos dois temas.
//
// As cores de fundo e de traço vêm dos tokens do CSS (--fundo-rgb e --tinta-rgb), então o shader
// acompanha o tema claro e o escuro. Sem WebGL, o css/fundo-luz.css mostra um degradê.
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uBase;     // cor do fundo
uniform vec3 uTinta;    // cor do traço neutro
uniform float uModo;    // 0 = contornos, 1 = malha
uniform float uForca;
uniform vec3 uCentro;   // centro x, centro y, raio das fontes de cor
uniform float uClaro;   // 1 no tema claro

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
  return v;
}

// Campo com distorção de domínio: dá o desenho de relevo orgânico
float campo(vec2 p, float t, vec2 m){
  vec2 q = vec2(fbm(p * 0.85 + vec2(t * 0.55, -t * 0.35)), fbm(p * 0.85 + vec2(-t * 0.4, t * 0.6) + 5.2));
  float f = fbm(p * 1.05 + q * 1.7 + vec2(0.0, t * 0.25));
  vec2 dm = p - m;
  f += 0.16 * exp(-dot(dm, dm) * 5.0);   // o cursor levanta um "morro" e as curvas desviam
  return f;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.045;
  vec2 m = uMouse * vec2(0.5 * uRes.x / uRes.y, 0.5);

  // Quatro fontes de cor nas posições dos pontos do símbolo, girando devagar
  float giro = t * 0.9;
  mat2 rot = mat2(cos(giro), -sin(giro), sin(giro), cos(giro));
  vec2 c = uCentro.xy + 0.04 * vec2(sin(t * 3.1), cos(t * 2.3));
  float R = uCentro.z * (1.0 + 0.08 * sin(t * 2.0));
  vec2 s0 = c + rot * vec2(0.0, R);
  vec2 s1 = c + rot * vec2(R, 0.0);
  vec2 s2 = c + rot * vec2(0.0, -R);
  vec2 s3 = c + rot * vec2(-R * 0.9, 0.0);

  vec3 roxo   = uClaro > 0.5 ? vec3(0.427, 0.239, 0.949) : vec3(0.541, 0.361, 1.000);
  vec3 laranja = vec3(1.000, 0.541, 0.239);
  vec3 verde  = uClaro > 0.5 ? vec3(0.082, 0.502, 0.239) : vec3(0.247, 0.749, 0.498);
  vec3 lilas  = uClaro > 0.5 ? vec3(0.541, 0.361, 1.000) : vec3(0.718, 0.612, 1.000);

  float k = uModo > 0.5 ? 2.2 : 3.4;
  vec2 pw = uv;
  if (uModo > 0.5) pw += 0.35 * (vec2(fbm(uv * 1.4 + t), fbm(uv * 1.4 - t + 3.0)) - 0.5);
  float w0 = exp(-dot(pw - s0, pw - s0) * k);
  float w1 = exp(-dot(pw - s1, pw - s1) * k);
  float w2 = exp(-dot(pw - s2, pw - s2) * k);
  float w3 = exp(-dot(pw - s3, pw - s3) * k);
  float soma = w0 + w1 + w2 + w3 + 1e-4;
  vec3 cor = (roxo * w0 + laranja * w1 + verde * w2 + lilas * w3) / soma;
  float perto = clamp(soma, 0.0, 1.0);

  // Curvas de nível com espessura constante: distância até a linha dividida pelo gradiente do campo
  float esc = 1.1;
  vec2 p = uv * esc;
  float e = 1.5 / uRes.y;
  float f  = campo(p, t, m * esc);
  float fx = campo(p + vec2(e, 0.0), t, m * esc);
  float fy = campo(p + vec2(0.0, e), t, m * esc);
  float niveis = 13.0;
  float g = length(vec2(fx - f, fy - f)) / e * niveis + 1e-4;
  float nivel = f * niveis;
  float px = abs(fract(nivel + 0.5) - 0.5) / g * uRes.y;     // distância em pixels até a curva
  float mestra = 1.0 - step(0.5, mod(floor(nivel + 0.5), 5.0));   // uma curva mais forte a cada cinco
  float largura = 0.55 + 0.45 * mestra;
  float linha = 1.0 - smoothstep(largura - 0.6, largura + 0.7, px);

  vec3 col = uBase;
  if (uModo > 0.5) {
    // Malha: cor viva, mais escura nas bordas para o texto ler bem
    col = mix(uBase, cor, smoothstep(0.0, 1.0, perto) * 0.82);
    col = mix(col, uTinta, linha * (0.05 + 0.07 * mestra));
  } else {
    // Contornos: lavagem leve de cor e linhas tingidas perto das fontes
    float lavar = perto * (uClaro > 0.5 ? 0.24 : 0.34);
    col = mix(col, cor, lavar * uForca);
    float a = linha * (0.12 + 0.78 * perto + 0.14 * mestra) * uForca;
    vec3 traco = mix(uTinta, cor, 0.25 + 0.75 * perto);
    col = mix(col, traco, clamp(a, 0.0, 1.0));
  }

  gl_FragColor = vec4(col, 1.0);
}`;
// Centro (x, y) e raio das fontes de cor, em unidades da altura da tela; força das linhas
const FORMAS = {
  capa: {
    centro: [
      .52,
      .06,
      .42
    ],
    forca: 1,
    modo: 0
  },
  topo: {
    centro: [
      .62,
      .12,
      .36
    ],
    forca: .75,
    modo: 0
  },
  chamada: {
    centro: [
      0,
      0,
      .5
    ],
    forca: 1,
    modo: 1
  }
};
const lerRGB = (el, nome, reserva) => {
  const v = getComputedStyle(el).getPropertyValue(nome).trim().split(/[\s,]+/).map(Number);
  const ok = v.length === 3 && v.every((n) => Number.isFinite(n));
  return (ok ? v : reserva).map((n) => n / 255);
};
function iniciar(canvas) {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    alpha: false,
    premultipliedAlpha: false
  });
  if (!gl) return;
  const compilar = (tipo, src) => {
    const s = gl.createShader(tipo);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
    return s;
  };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  } catch {
    return;
  }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
    -1,
    -1,
    3,
    -1,
    -1,
    3
  ]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(prog, n);
  const uRes = u("uRes"), uTime = u("uTime"), uMouse = u("uMouse");
  const uBase = u("uBase"), uTinta = u("uTinta"), uClaro = u("uClaro");
  const cfg = FORMAS[canvas.dataset.luz || "capa"] ?? FORMAS.capa;
  gl.uniform3f(u("uCentro"), ...cfg.centro);
  gl.uniform1f(u("uForca"), cfg.forca);
  gl.uniform1f(u("uModo"), cfg.modo);
  // Cores do tema atual (o canvas herda os tokens do bloco em que está)
  const aplicarTema = () => {
    gl.uniform3f(uBase, ...lerRGB(canvas, "--fundo-rgb", [
      18,
      13,
      38
    ]));
    gl.uniform3f(uTinta, ...lerRGB(canvas, "--tinta-rgb", [
      244,
      240,
      232
    ]));
    gl.uniform1f(uClaro, getComputedStyle(canvas).colorScheme === "light" ? 1 : 0);
  };
  aplicarTema();
  // As linhas são finas: renderiza perto da resolução CSS (sem multiplicar pela densidade da tela),
  // o que mantém o traço nítido sem pesar na GPU
  const ESCALA = .8;
  const ajustar = () => {
    const w = Math.max(1, Math.round(canvas.clientWidth * ESCALA));
    const h = Math.max(1, Math.round(canvas.clientHeight * ESCALA));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(uRes, w, h);
  };
  ajustar();
  const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let mouse = [0, 0];
  let alvo = [0, 0];
  if (!reduzido) {
    canvas.parentElement?.parentElement?.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect();
      alvo = [((e.clientX - r.left) / r.width - .5) * 2, -((e.clientY - r.top) / r.height - .5) * 2];
    }, { passive: true });
  }
  let visivel = true;
  let rodando = false;
  const inicio = performance.now() - Math.random() * 2e4;
  const desenhar = (agora) => {
    mouse = [mouse[0] + (alvo[0] - mouse[0]) * .05, mouse[1] + (alvo[1] - mouse[1]) * .05];
    gl.uniform1f(uTime, (agora - inicio) / 1e3);
    gl.uniform2f(uMouse, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (agora) => {
    if (!visivel) {
      rodando = false;
      return;
    }
    desenhar(agora);
    requestAnimationFrame(loop);
  };
  new ResizeObserver(() => {
    ajustar();
    if (reduzido || !rodando) desenhar(performance.now());
  }).observe(canvas);
  window.addEventListener("nexus:tema", () => {
    aplicarTema();
    desenhar(performance.now());
  });
  desenhar(performance.now());
  canvas.classList.add("pronto");
  canvas.parentElement?.classList.add("com-webgl");
  if (reduzido) return;
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting && !document.hidden;
    if (visivel && !rodando) {
      rodando = true;
      requestAnimationFrame(loop);
    }
  }).observe(canvas);
  document.addEventListener("visibilitychange", () => {
    visivel = !document.hidden;
    if (visivel && !rodando) {
      rodando = true;
      requestAnimationFrame(loop);
    }
  });
}
// Chamado pelo motion.js (depois da chegada da troca de página: compilar o shader trava a GPU por um instante)
export function iniciarLuz() {
  document.querySelectorAll("canvas[data-luz]").forEach(iniciar);
}
