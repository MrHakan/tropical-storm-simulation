import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { dictionaries, setLanguage, t } from '../src/i18n/index.js';
import en from '../src/i18n/handbook.en.js';
import tr from '../src/i18n/handbook.tr.js';

const names = s => (s.match(/\{\w+\}/g) || []).sort().join();
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('English and Turkish have the same strings with the same blanks', () => {
  assert.deepEqual(Object.keys(dictionaries.tr).sort(), Object.keys(dictionaries.en).sort());
  for (const key of Object.keys(dictionaries.en)) {
    assert.equal(names(dictionaries.tr[key]), names(dictionaries.en[key]), key);
    assert.ok(dictionaries.en[key].trim() && dictionaries.tr[key].trim(), key + ' is empty');
  }
});

test('every string the code asks for exists, and every string is asked for', async () => {
  const files = (await readdir(new URL('../src', import.meta.url), { recursive: true })).filter(f => f.endsWith('.js') && !f.startsWith('i18n'));
  const code = (await Promise.all(files.map(f => read('src/' + f)))).join('\n'), page = await read('index.html');
  const keys = new Set(Object.keys(dictionaries.en)), wanted = [...code.matchAll(/\bt\('([\w.]+)'[,)]/g), ...page.matchAll(/data-(?:t|label)="([\w.]+)"/g)].map(m => m[1]);
  for (const key of wanted) assert.ok(keys.has(key), 'no text for ' + key);
  /* keys put together at run time are found by the part that is written out */
  const literals = [...code.matchAll(/['`]([a-z]\w*(?:\.[\w]*)*)(?=['`$])/g)].map(m => m[1]).filter(s => s.includes('.'));
  const unused = [...keys].filter(k => !wanted.includes(k) && !literals.some(l => k === l || (l.endsWith('.') || /\d?$/.test(l)) && k.startsWith(l)));
  assert.deepEqual(unused, []);
});

test('filling in blanks', () => {
  setLanguage('en');
  assert.equal(t('watch.numbered', { n: 7 }), 'Watch no. 7');
  assert.throws(() => t('no.such.key'));
  setLanguage('xx');
  assert.equal(t('title'), 'Storm Card', 'an unknown language falls back to English');
});

test('both handbooks have the same sections, figures and tables', () => {
  const outline = book => book.sections.map(s => [s.id, (s.html.match(/data-figure="\w+"/g) || []).join(), (s.html.match(/<tr>/g) || []).length, (s.html.match(/<li/g) || []).length]);
  assert.deepEqual(outline(tr), outline(en));
});
