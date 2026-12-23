import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { bundle } from '../tools/bundle.mjs';

const at = path => new URL('../' + path, import.meta.url), read = path => readFile(at(path), 'utf8');

test('the service worker keeps every file the site needs, and no other', async () => {
  const listed = [...(await read('sw.js')).match(/const FILES = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
  const inside = async (folder, kind) => (await readdir(at(folder), { recursive: true })).filter(f => kind.test(f)).map(f => `${folder}/${f}`);
  const needed = ['./', 'index.html', 'manifest.webmanifest', ...await inside('src', /\.js$/), ...await inside('styles', /\.css$/), ...await inside('fonts', /\.woff2$/), ...await inside('icons', /\.(svg|png)$/)];
  assert.deepEqual(listed.slice().sort(), needed.sort());
});

test('everything the page, the manifest and the stylesheets point to is there', async () => {
  const page = await read('index.html'), manifest = JSON.parse(await read('manifest.webmanifest')), fonts = await read('styles/fonts.css');
  const paths = [...page.matchAll(/(?:href|src)="([^"#:]+)"/g)].map(m => m[1]).concat(manifest.icons.map(i => i.src), [...fonts.matchAll(/url\(\.\.\/(.+?)\)/g)].map(m => m[1]));
  assert.ok(paths.length > 15);
  await Promise.all(paths.map(p => access(at(p))));
});

test('nothing is loaded from another site', async () => {
  for (const file of ['index.html', 'styles/main.css', 'styles/fonts.css']) assert.doesNotMatch(await read(file), /(?:src|href|url)\s*[=(]\s*["']?https?:/, file);
});

test('the single-file edition stands alone and its script parses', async () => {
  const page = await bundle(), script = page.match(/<script type="module">([\s\S]*)<\/script>/)[1];
  assert.doesNotMatch(page, /<link rel="(manifest|stylesheet|preload)"|<script[^>]+src=/);
  assert.doesNotMatch(page.match(/<style>([\s\S]*?)<\/style>/)[1], /url\((?!data:)/);
  assert.doesNotThrow(() => new Function(script));
});
