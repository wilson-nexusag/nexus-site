// Verifica as regras de docs/regras-de-conteudo.md no código do site.
// Rode antes de publicar: npm run check:regras (o GitHub Actions também roda antes de cada deploy).
import fs from 'node:fs';
import path from 'node:path';

const RAIZ = path.resolve(import.meta.dirname, '..');
const PASTAS = ['site'];
// Código de terceiros, que não escrevemos (a biblioteca de rolagem Lenis)
const IGNORAR = [path.join('site', 'js', 'vendor')];
const EXTENSOES = new Set(['.js', '.mjs', '.css', '.html', '.md', '.json', '.svg']);

// Plus Jakarta Sans fica de fora: é fonte oficial da marca Nexus (docs/identidade-visual.md), e a marca tem prioridade.
// Geist Mono também fica de fora (só a Geist sem "Mono" é proibida): é usada apenas nos títulos de seção ({Serviços}), não como fonte principal.
const fontesProibidas = [
  'Inter', 'Manrope', 'Outfit', 'DM Sans', 'Space Grotesk', 'Satoshi', 'General Sans',
  'Poppins', 'Montserrat', 'Roboto', 'Open Sans', 'Lato', 'Nunito', 'Raleway', 'Geist(?![\\s+-]Mono)', 'IBM Plex Sans',
  'Work Sans', 'Sora', 'Instrument Serif', 'Fraunces', 'Playfair Display',
];
const iconesProibidos = [
  'lucide', 'heroicons', 'feather-icons', 'react-feather', 'tabler', 'phosphor', 'font-awesome', 'fontawesome',
  'material-icons', 'material-symbols', 'bootstrap-icons', 'ionicons',
];

const regras = [
  { nome: 'Travessão ou meia-risca', re: /[—–]/ },
  { nome: 'Ponto médio ou bolinha separadora', re: /[·•]/ },
  { nome: 'Cápsula: border-radius 999px/9999px', re: /border-radius\s*:\s*9{3,}px/i },
  { nome: 'Cápsula: rounded-full', re: /\brounded-full\b/ },
  { nome: 'Numeral marcando tópico (01, /01, Nº 01, Etapa 01)', re: /(?:>|["'`]|^)\s*(?:\/?0[1-9]|N[ºo°]\s*\d+|Etapa\s+\d+)\s*(?:<|["'`]|$)/ },
  { nome: 'Biblioteca de ícones proibida', re: new RegExp(`(?:from|import|href|src)[^\\n]*(?:${iconesProibidos.join('|')})`, 'i') },
  { nome: 'Fonte proibida', re: new RegExp(`(?:font-family|@fontsource[-\\w]*/|fonts\\.googleapis\\.com[^\\n]*family=)[^;\\n]*\\b(?:${fontesProibidas.map((f) => f.replace(/ /g, '[ +-]')).join('|')})\\b`, 'i') },
  { nome: 'Emoji', re: /\p{Extended_Pictographic}/u, ignorar: /©|®|™/ },
  { nome: 'Acentuação corrompida (arquivo salvo com codificação errada)', re: /Ã[\u0080-¿ -ÿ]|Â[ -¿]/ },
];

function arquivos(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (IGNORAR.includes(path.relative(RAIZ, p))) return [];
    if (e.isDirectory()) return arquivos(p);
    return EXTENSOES.has(path.extname(e.name)) ? [p] : [];
  });
}

const problemas = [];
for (const arq of PASTAS.flatMap((p) => arquivos(path.join(RAIZ, p)))) {
  const linhas = fs.readFileSync(arq, 'utf8').split(/\r?\n/);
  linhas.forEach((linha, i) => {
    for (const r of regras) {
      if (!r.re.test(linha)) continue;
      if (r.ignorar && !r.re.test(linha.replace(new RegExp(r.ignorar, 'g'), ''))) continue;
      problemas.push(`${path.relative(RAIZ, arq)}:${i + 1}  [${r.nome}]  ${linha.trim().slice(0, 110)}`);
    }
  });
}

if (problemas.length) {
  console.error(`\nRegras de conteúdo violadas (${problemas.length}). Veja docs/regras-de-conteudo.md\n`);
  for (const p of problemas) console.error('  ' + p);
  console.error('');
  process.exit(1);
}
console.log('Regras de conteúdo: tudo certo.');
