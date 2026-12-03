// Menyusun index.html dan lab.html dari src/: merender semua rumus dengan KaTeX dan menyisipkan CSS + font KaTeX.
// Pemakaian: npm install && npm run build      (BUILD_ID opsional untuk penanda versi)
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const katex = require('katex');
const KDIR = path.join(path.dirname(require.resolve('katex/package.json')), 'dist');
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const SRC = path.join(ROOT, 'src');
const BUILD = process.env.BUILD_ID || new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '');

const files = (dir, ext) => fs.readdirSync(dir).filter(f => f.endsWith(ext)).sort().map(f => path.join(dir, f));
const read = f => fs.readFileSync(f, 'utf8');

let n = 0, errs = 0;
const render = (tex, display, ctx) => {
  n++;
  try { return katex.renderToString(tex, { displayMode: display, throwOnError: true, strict: false, output: 'html' }); }
  catch (e) { errs++; console.error('KaTeX:', e.message, '\n  di:', ctx.slice(0, 160).replace(/\n/g, ' ')); return '<code>' + tex.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</code>'; }
};
let css = read(path.join(KDIR, 'katex.min.css'));
css = css.replace(/src:url\(([^)]+?\.woff2)\)\s*format\("woff2"\)[^;}]*/g, (m, u) =>
  'src:url(data:font/woff2;base64,' + fs.readFileSync(path.join(KDIR, u)).toString('base64') + ') format("woff2")');

function page(htmlFiles, jsFiles, title) {
  let html = htmlFiles.map(read).join('\n');
  html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="build" content="' + BUILD + '">');
  if (title) html = html.replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>');
  html = html.replace(/\\begin\{psmallmatrix\}/g, '\\left(\\begin{smallmatrix}').replace(/\\end\{psmallmatrix\}/g, '\\end{smallmatrix}\\right)');
  html = html.replace(/\\\[([\s\S]+?)\\\]/g, (m, t) => render(t, true, m));
  html = html.replace(/\\\(([\s\S]+?)\\\)/g, (m, t) => render(t, false, m));
  html = html.replace('/*KATEX_CSS*/', css);
  html += '\n<script>\n{\n' + jsFiles.map(read).join('\n') + '\n}\n</script>\n</body>\n</html>\n';
  return html;
}

const core = path.join(SRC, 'js', '00-core.js');
const index = page(files(SRC, '.html'), files(path.join(SRC, 'js'), '.js'));
const lab = page([path.join(SRC, '00-head.html')].concat(files(path.join(SRC, 'lab'), '.html')),
  [core, path.join(SRC, 'lab', 'engine.cjs'), path.join(SRC, 'lab', 'selftest.cjs')].concat(files(path.join(SRC, 'lab', 'js'), '.js')),
  'Laboratorium Invariansi Universal');
fs.writeFileSync(path.join(ROOT, 'index.html'), index);
fs.writeFileSync(path.join(ROOT, 'lab.html'), lab);
console.log('build:', BUILD, '| rumus:', n, '| galat:', errs, '| index:', (index.length / 1024).toFixed(0), 'KB | lab:', (lab.length / 1024).toFixed(0), 'KB');
if (errs) process.exit(1);
