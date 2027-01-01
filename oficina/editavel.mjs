// Gera a página do mundo editável a partir da página do jogo: node oficina/editavel.mjs [pasta]
// Sem pasta: editor/index.html, para testar em http://localhost:5179/editor/. Com pasta: a página que vai para o claude.ai.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const raiz = new URL('..', import.meta.url), pasta = process.argv[2]; let h = readFileSync(new URL('jogo/index.html', raiz), 'utf8');
const poe = (a, b) => { if (h.split(a).length !== 2) throw Error('não achei: ' + a); h = h.replace(a, () => b); }, ed = pasta ? 'editor/' : '../editor/';
poe('<title>Vaeloria</title>', (pasta ? '' : '<base href="../jogo/">') + '<title>Vaeloria — mundo editável</title>');
poe('<script type="importmap">', `<link rel="stylesheet" href="${ed}editor.css"><script>window.VAELORIA_EDITAVEL = true;</script>\n<script type="importmap">`);
poe('</body>', `<script type="module" src="${ed}editor.js"></script>\n</body>`);
writeFileSync(pasta ? join(pasta, 'index.html') : new URL('editor/index.html', raiz), h);
