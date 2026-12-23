/* Packs the whole site into one HTML page. It understands just the import and export forms this project
   uses and stops with an error at any other, so there is nothing to install. */

import { readFile } from 'node:fs/promises';
import { dirname, extname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const MIME = { '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const dataUri = async path => `data:${MIME[extname(path)]};base64,${(await readFile(path)).toString('base64')}`;

/** Modules in the order they must run, the one asked for last. */
async function collect(path, seen = new Map(), stack = []) {
  if (stack.includes(path)) throw new Error('Circular import: ' + [...stack, path].map(p => relative(root, p)).join(' > '));
  if (seen.has(path)) return seen;
  const code = await readFile(path, 'utf8'), from = [...code.matchAll(/^import .+ from '(.+)';$/gm)].map(m => join(dirname(path), m[1]));
  for (const next of from) await collect(next, seen, [...stack, path]);
  return seen.set(path, code);
}

function wrap(path, code, name) {
  const exported = [];
  const body = code
    .replace(/^import (.+) from '(.+)';$/gm, (_, what, where) => {
      const source = name(join(dirname(path), where));
      return what.startsWith('{') ? `const ${what.replace(/ as /g, ': ')} = ${source};` : `const ${what} = ${source}.default;`;
    })
    .replace(/^export default /gm, () => { exported.push('default: $default'); return 'const $default = '; })
    .replace(/^export ((?:async )?function|const) ([\w$]+)/gm, (_, kind, id) => { exported.push(id); return `${kind} ${id}`; });
  if (/^(import|export)\b/m.test(body)) throw new Error('Cannot bundle this line of ' + relative(root, path) + ': ' + body.match(/^(import|export)\b.*/m)[0]);
  return `const ${name(path)} = (() => {\n${body}\nreturn { ${exported.join(', ')} };\n})();`;
}

export async function bundle() {
  const modules = await collect(join(root, 'src/app.js')), names = [...modules.keys()], name = path => '$' + names.indexOf(path);
  const script = [...modules].map(([path, code]) => wrap(path, code, name)).join('\n');
  let fonts = await readFile(join(root, 'styles/fonts.css'), 'utf8');
  for (const [whole, file] of fonts.matchAll(/url\(\.\.\/(.+?)\)/g)) fonts = fonts.replace(whole, `url(${await dataUri(join(root, file))})`);
  const styles = fonts + await readFile(join(root, 'styles/main.css'), 'utf8'), icon = await dataUri(join(root, 'icons/icon.svg'));
  if (/<\/(script|style)/i.test(script + styles)) throw new Error('A closing tag in the code would end the page early');
  const page = await readFile(join(root, 'index.html'), 'utf8');
  return page
    .replace(/^<link rel="(manifest|preload|apple-touch-icon|stylesheet)".*\n/gm, '')
    .replace(/href="icons\/icon\.svg"/, () => `href="${icon}"`)
    .replace(/<script type="module" src=".+"><\/script>/, () => `<style>\n${styles}</style>\n<script type="module">\n${script}\n</script>`);
}
