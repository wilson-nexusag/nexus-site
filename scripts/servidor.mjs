// Abre o site no computador para testar: node scripts/servidor.mjs (ou npm run dev)
// Serve a pasta site/ em http://localhost:4321. Não precisa instalar nada, só ter o Node.
// Por que não abrir o index.html direto? Os caminhos do site começam na raiz (/css/..., /js/...)
// e os scripts são módulos, que o navegador só carrega por http.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PASTA = path.resolve(import.meta.dirname, '..', 'site');
const PORTA = Number(process.env.PORT) || 4321;
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.gif': 'image/gif',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.webm': 'video/webm',
};

http.createServer((req, res) => {
  let caminho = path.join(PASTA, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!caminho.startsWith(PASTA)) { res.writeHead(403); res.end(); return; }
  if (fs.existsSync(caminho) && fs.statSync(caminho).isDirectory()) caminho = path.join(caminho, 'index.html');
  if (!fs.existsSync(caminho)) {
    res.writeHead(404, { 'content-type': TIPOS['.html'] });
    fs.createReadStream(path.join(PASTA, '404.html')).pipe(res);
    return;
  }
  // no-cache + Last-Modified: o navegador guarda os arquivos e só pergunta se mudaram (304). Assim o teste local
  // fica parecido com o site no ar (fontes e pré-carregamento reaproveitados na troca de página) e uma edição
  // aparece no próximo recarregar.
  const data = fs.statSync(caminho).mtime.toUTCString();
  if (req.headers['if-modified-since'] === data) { res.writeHead(304, { 'cache-control': 'no-cache', 'last-modified': data }); res.end(); return; }
  res.writeHead(200, { 'content-type': TIPOS[path.extname(caminho).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-cache', 'last-modified': data });
  fs.createReadStream(caminho).pipe(res);
}).listen(PORTA, () => console.log(`Site rodando em http://localhost:${PORTA}  (Ctrl+C para parar)`));
