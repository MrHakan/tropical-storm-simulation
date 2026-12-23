/* The page: one chart and one barograph shared by the modes, and the settings that outlive a visit. */

import { compassPoint, beaufort } from './model/angles.js';
import { fallOf } from './model/method.js';
import { createChart } from './chart/chart.js';
import { createBarograph } from './barograph.js';
import { language, setLanguage, t } from './i18n/index.js';
import { createBenchMode } from './ui/bench.js';
import { $, onAct, render } from './ui/dom.js';
import { bearing, clock, dayOf, num, setClock, signed } from './ui/format.js';
import { createHandbook } from './ui/handbook.js';
import { createWatchMode } from './ui/watch.js';

/* ---------- settings ---------- */

const KEY = 'storm-card';
function stored() {
  try {
    /* the simulator's first version kept its settings under another name */
    return JSON.parse(localStorage.getItem(KEY) || localStorage.getItem('trs') || '{}') || {};
  } catch { return {}; }
}
const old = stored(), count = v => Number.isInteger(v) && v >= 0 ? v : 0, kept = old.record || {};
const prefs = { hemi: old.hemi === 'S' ? 'S' : 'N', light: ['day', 'night'].includes(old.light) ? old.light : null, record: { stood: count(kept.stood), shift: count(kept.shift), side: count(kept.side), order: count(kept.order) } };
setLanguage(old.lang || ((navigator.language || 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en'));

/* ---------- what the modes share ---------- */

const dark = matchMedia('(prefers-color-scheme: dark)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let mode = null, saying = 0;
const modes = {};
const pass = name => (...args) => modes[mode] && modes[mode][name] && modes[mode][name](...args);

const shell = {
  prefs, panel: $('panel'),
  is: name => mode === name,
  calm: () => calm.matches,
  chart: createChart($('chart'), { card: pass('card'), ship: pass('ship'), storm: pass('storm'), moved: pass('moved') }),
  barograph: createBarograph($('drum'), { scrub: pass('scrub') }),
  save() { try { localStorage.setItem(KEY, JSON.stringify({ lang: language(), ...prefs })); } catch { /* private browsing: nothing is kept */ } },
  say(words, urgent) { const e = $('say'); e.textContent = words; e.className = 'on' + (urgent ? ' urgent' : ''); clearTimeout(saying); saying = setTimeout(() => { e.className = ''; }, 3200); },
  async copy(words, done) { try { await navigator.clipboard.writeText(words); shell.say(t(done)); } catch { shell.say(t('say.copyFailed'), true); } },
  address(watch) { const url = watch ? '#watch-' + watch : location.pathname + location.search; try { history.replaceState(null, '', url); } catch { /* a page opened from disk or in a frame may not allow it */ } },
  /* inside another page's frame the address is not one that can be handed on */
  link: () => self === top ? location.href : null,
  setHemisphere(h) { if (prefs.hemi === h) return; prefs.hemi = h; shell.save(); switches(); modes.watch.hemisphere(); modes.chart.hemisphere(); modes.book.language(); if (mode !== 'book') modes[mode].enter(); shell.say(t('say.hemi.' + h)); },
  title(world, time = world.t) {
    $('water').textContent = t('water.' + world.hemi);
    $('clock').textContent = t('clock', { d: dayOf(world, time), c: clock(world, time) });
  },
  /** The three readings beside the barograph. now has p, tide, from and kt. */
  instruments(world, now) {
    setClock(world.hour);
    const words = `<dt>${t('inst.baro')}</dt><dd>${num(now.p, 1)}<small> hPa</small></dd><dd class="sub">${t('inst.below', { d: signed(-fallOf(now), 1) })}</dd>
      <dt>${t('inst.wind')}</dt><dd>${bearing(now.from)}<small> ${compassPoint(now.from)}</small></dd><dd class="sub">${t('inst.force', { b: beaufort(now.kt), k: Math.round(now.kt) })}</dd>`;
    const e = $('instruments');
    if (e.dataset.words !== words) { e.dataset.words = words; e.innerHTML = words; }
  },
  cardbar(html) { const e = $('cardbar'); if (e.dataset.html !== html) { e.dataset.html = html; render(e, html); e.hidden = !html; } }
};
modes.watch = createWatchMode(shell);
modes.chart = createBenchMode(shell);
modes.book = createHandbook(shell);

/* ---------- switches ---------- */

const light = () => prefs.light || (dark.matches ? 'night' : 'day');
function applyLight() {
  document.documentElement.dataset.light = light();
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(document.documentElement).getPropertyValue('--land').trim();
  shell.chart.recolour(); shell.barograph.recolour(); switches();
}
function switches() {
  document.querySelectorAll('[data-act="mode"]').forEach(b => b.setAttribute('aria-current', b.dataset.v === mode ? 'page' : 'false'));
  document.querySelectorAll('[data-act="lang"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === language()));
  document.querySelectorAll('[data-act="hemi"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === prefs.hemi));
  const b = document.querySelector('[data-act="light"]');
  b.lastElementChild.textContent = t(light() === 'night' ? 'light.day' : 'light.night');
  b.setAttribute('aria-label', b.lastElementChild.textContent);
}
function words() {
  document.documentElement.lang = language();
  document.title = t('title');
  document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
  document.querySelectorAll('[data-label]').forEach(e => { e.setAttribute('aria-label', t(e.dataset.label)); });
  switches();
}
function enter(name) {
  if (mode === name) return;
  if (mode) modes[mode].leave();
  mode = name;
  document.body.dataset.mode = name;
  switches();
  modes[name].enter();
}

onAct(document.body, (name, v) => {
  if (name === 'mode') enter(v);
  else if (name === 'lang') { setLanguage(v); shell.save(); words(); $('cardbar').dataset.html = ''; $('instruments').dataset.words = ''; modes.book.language(); if (mode !== 'book') modes[mode].language(); }
  else if (name === 'hemi') shell.setHemisphere(v);
  else if (name === 'light') { prefs.light = light() === 'night' ? 'day' : 'night'; shell.save(); applyLight(); }
  else if (name === 'in') shell.chart.zoom(1.35);
  else if (name === 'out') shell.chart.zoom(1 / 1.35);
  else if (name === 'fit') pass('fit')();
  else if (name === 'card' || name === 'mark') pass('act')(name);
});
dark.addEventListener('change', applyLight);
document.addEventListener('keydown', e => {
  const tag = e.target.tagName;
  if (e.ctrlKey || e.metaKey || e.altKey || tag === 'INPUT' || tag === 'SELECT' || (e.code === 'Space' && (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY'))) return;
  if (pass('key')(e)) e.preventDefault();
});

/* ---------- start ---------- */

function fromAddress() {
  const m = /^#watch-(\d{1,4})([NS])$/.exec(location.hash);
  if (m) prefs.hemi = m[2];
  return m ? Number(m[1]) : null;
}
words(); applyLight();
const asked = fromAddress();
mode = 'watch'; document.body.dataset.mode = 'watch';
modes.watch.begin(asked);
switches();
addEventListener('hashchange', () => { const n = fromAddress(); if (n) { enter('watch'); modes.watch.begin(n); switches(); } });
/* the canvases need the faces before they can letter with them */
Promise.all(['500 12px Archivo', 'italic 500 12px Archivo', '600 12px Archivo', 'italic 600 15px Besley'].map(f => document.fonts.load(f, 'ağ'))).then(() => { shell.chart.recolour(); shell.barograph.recolour(); });

if ('serviceWorker' in navigator && document.querySelector('link[rel="manifest"]') && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
