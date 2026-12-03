// Menyusun index.html dari src/: merender semua rumus dengan KaTeX dan menyisipkan CSS + font KaTeX.
// Pemakaian: npm install && npm run build
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const katex = require('katex');
const KDIR = path.join(path.dirname(require.resolve('katex/package.json')), 'dist');
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const SRC = path.join(ROOT, 'src');

let html = fs.readdirSync(SRC).filter(f => f.endsWith('.html')).sort()
  .map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n');
html = html.replace(/\\begin\{psmallmatrix\}/g, '\\left(\\begin{smallmatrix}').replace(/\\end\{psmallmatrix\}/g, '\\end{smallmatrix}\\right)');

let n = 0, errs = 0;
const render = (tex, display, ctx) => {
  n++;
  try { return katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: false, output: 'html' }); }
  catch (e) { errs++; console.error('KaTeX:', e.message, '\n  di:', ctx.slice(0, 160)); return '<code>' + tex.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</code>'; }
};
html = html.replace(/\\\[([\s\S]+?)\\\]/g, (m, t) => render(t, true, m));
html = html.replace(/\\\(([\s\S]+?)\\\)/g, (m, t) => render(t, false, m));

let css = fs.readFileSync(path.join(KDIR, 'katex.min.css'), 'utf8');
css = css.replace(/src:url\(([^)]+?\.woff2)\)\s*format\("woff2"\)[^;}]*/g, (m, u) =>
  'src:url(data:font/woff2;base64,' + fs.readFileSync(path.join(KDIR, u)).toString('base64') + ') format("woff2")');
html = html.replace('/*KATEX_CSS*/', css);

const js = fs.readdirSync(path.join(SRC, 'js')).filter(f => f.endsWith('.js')).sort()
  .map(f => fs.readFileSync(path.join(SRC, 'js', f), 'utf8')).join('\n');
html += '\n<script>\n{\n' + js + '\n}\n</script>\n</body>\n</html>\n';

fs.writeFileSync(path.join(ROOT, 'index.html'), html);
console.log('rumus:', n, 'galat:', errs, 'ukuran:', (html.length / 1024).toFixed(0), 'KB');
if (errs) process.exit(1);
