// Shader da luz animada. Um único arquivo atende a capa, os topos das páginas e as chamadas.

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uForma;   // centro x, centro y, raio
uniform float uBrilho;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), u.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.02 + 17.0; a *= 0.5; }
  return v;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime * 0.06;

  // Distorção orgânica: o contorno da luz "respira"
  vec2 q = vec2(fbm(uv * 1.2 + vec2(t, -t)), fbm(uv * 1.2 + vec2(-t * 0.8, t * 1.1) + 4.0));
  vec2 p = uv + (q - 0.5) * 0.38;

  vec2 c = vec2(uForma.x + 0.07 * sin(t * 2.1), uForma.y + 0.06 * cos(t * 1.7)) + uMouse * 0.035;
  float r = uForma.z * (1.0 + 0.03 * sin(t * 3.0));
  float d = length(p - c) - r;               // < 0 dentro da esfera
  float ang = atan(p.y - c.y, p.x - c.x);

  vec3 roxo   = vec3(0.427, 0.239, 0.949);
  vec3 medio  = vec3(0.541, 0.361, 1.000);
  vec3 lilas  = vec3(0.718, 0.612, 1.000);
  vec3 palido = vec3(0.905, 0.875, 1.000);
  vec3 vinho  = vec3(0.620, 0.240, 0.860);   // tom entre roxo e magenta, dá profundidade
  vec3 quente = vec3(1.000, 0.541, 0.239);   // laranja da marca, só um toque

  // Interior: lavanda clara com nuvens de roxo
  float nuv = fbm(p * 2.2 + vec2(t * 1.5, t));
  vec3 dentro = mix(lilas, palido, smoothstep(0.35, 0.75, nuv));
  dentro = mix(dentro, medio, 0.35 * (1.0 - nuv));
  float preench = smoothstep(0.04, -0.30, d);

  // Borda: faixa de luz intensa, mais forte de um lado
  float faixa = exp(-pow(d * 7.5, 2.0));
  float lado = 0.55 + 0.45 * sin(ang * 1.0 + t * 2.0 + 1.2);
  vec3 corBorda = mix(roxo, vinho, 0.5 + 0.5 * sin(ang * 2.0 - t * 3.0));
  corBorda = mix(corBorda, quente, 0.10 * smoothstep(0.6, 1.0, sin(ang - t * 2.5)));

  // Halo externo que se dissolve no escuro
  float halo = exp(-max(d, 0.0) * 4.2);

  vec3 col = vec3(0.0);
  // O interior escurece em direção ao centro: a luz fica concentrada no arco
  float fundoInterno = smoothstep(-0.55, -0.05, d);
  col += dentro * preench * (0.35 + 0.55 * fundoInterno);
  col += corBorda * faixa * (1.1 + 0.9 * lado);
  col += roxo * halo * 0.4;
  col += medio * halo * halo * 0.2;

  col *= uBrilho;
  col = 1.0 - exp(-col * 1.35);              // tom suave, sem estourar

  // Base escura, com um leve tom de navy
  vec3 base = vec3(0.039, 0.027, 0.078);
  col = max(col, base);

  gl_FragColor = vec4(col, 1.0);
}`;

// Posição e tamanho da esfera para cada uso
const FORMAS: Record<string, { forma: [number, number, number]; brilho: number }> = {
  capa: { forma: [1.0, 0.62, 0.9], brilho: 1.0 },
  topo: { forma: [0.85, 0.55, 0.62], brilho: 0.75 },
  chamada: { forma: [0.0, 1.05, 0.95], brilho: 1.0 },
};

function iniciar(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return;

  const compilar = (tipo: number, src: string) => {
    const s = gl.createShader(tipo)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
    return s;
  };
  let prog: WebGLProgram;
  try {
    prog = gl.createProgram()!;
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
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');
  const uForma = gl.getUniformLocation(prog, 'uForma');
  const uBrilho = gl.getUniformLocation(prog, 'uBrilho');

  const cfg = FORMAS[canvas.dataset.luz || 'capa'] ?? FORMAS.capa;
  gl.uniform3f(uForma, ...cfg.forma);
  gl.uniform1f(uBrilho, cfg.brilho);

  // A luz é desfocada por natureza: renderizar em meia resolução economiza bateria sem perder qualidade
  const ESCALA = 0.5;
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
  new ResizeObserver(ajustar).observe(canvas);

  const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mouse = [0, 0];
  let alvo = [0, 0];
  if (!reduzido) {
    window.addEventListener('pointermove', (e) => {
      alvo = [(e.clientX / window.innerWidth - 0.5) * 2, -(e.clientY / window.innerHeight - 0.5) * 2];
    }, { passive: true });
  }

  let visivel = true;
  let rodando = false;
  const inicio = performance.now() - Math.random() * 20000;
  const desenhar = (agora: number) => {
    mouse = [mouse[0] + (alvo[0] - mouse[0]) * 0.03, mouse[1] + (alvo[1] - mouse[1]) * 0.03];
    gl.uniform1f(uTime, (agora - inicio) / 1000);
    gl.uniform2f(uMouse, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (agora: number) => {
    if (!visivel) { rodando = false; return; }
    desenhar(agora);
    requestAnimationFrame(loop);
  };

  desenhar(performance.now());
  canvas.classList.add('pronto');
  canvas.parentElement?.classList.add('com-webgl');
  if (reduzido) return;

  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting && !document.hidden;
    if (visivel && !rodando) { rodando = true; requestAnimationFrame(loop); }
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    visivel = !document.hidden;
    if (visivel && !rodando) { rodando = true; requestAnimationFrame(loop); }
  });
}

document.querySelectorAll<HTMLCanvasElement>('canvas[data-luz]').forEach(iniciar);
