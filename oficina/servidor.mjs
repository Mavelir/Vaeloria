// Servidor local: entrega o jogo e a oficina, e grava o que a oficina produz.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import { fileURLToPath } from 'node:url';
const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const original = path.join(os.homedir(), 'Downloads', 'Meshy_AI_elfa_base_20261215_image-to-3d-texture.glb');
const tipos = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json', '.glb':'model/gltf-binary', '.png':'image/png', '.jpg':'image/jpeg', '.webp':'image/webp', '.css':'text/css' };
http.createServer((q, r) => {
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  const alvo = u === '/original.glb' ? original : path.join(raiz, u.endsWith('/') ? u + 'index.html' : u);
  if (alvo !== original && !alvo.startsWith(raiz + path.sep)) { r.writeHead(403); return r.end(); }
  if (q.method === 'POST') {
    const o = q.headers.origin; if (o && o !== 'http://localhost:5179') { r.writeHead(403); return r.end(); }
    fs.mkdirSync(path.dirname(alvo), { recursive: true });
    return q.pipe(fs.createWriteStream(alvo)).on('finish', () => r.end('ok'));
  }
  fs.stat(alvo, (e, s) => { if (e || !s.isFile()) { r.writeHead(404); return r.end('404'); }
    r.writeHead(200, { 'content-type': tipos[path.extname(alvo)] || 'application/octet-stream', 'content-length': s.size, 'cache-control': 'no-store' });
    fs.createReadStream(alvo).pipe(r); });
}).listen(5179, 'localhost', () => console.log('http://localhost:5179'));
