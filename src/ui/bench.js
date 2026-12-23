/* The open chart: the storm in plain sight, everything adjustable, and the textbook working beside it. */

import { diff, norm } from '../model/angles.js';
import { checkSeat, seatFor, within } from '../model/card.js';
import { RELATIVE, closestApproach, placeOf, readLog } from '../model/method.js';
import { dangerArea, field, forecast, hoursToDanger, saffirSimpson, stormClass } from '../model/storm.js';
import { SITUATIONS } from '../model/watches.js';
import { createWorld, giveOrder, instruments, observe, run } from '../model/world.js';
import { t } from '../i18n/index.js';
import { $, button, onAct, render } from './dom.js';
import { bearing, clock, fixed, num, position, windOn } from './format.js';
import { logTable, workedSteps, zoneClass } from './worked.js';

const RATES = [0.25, 0.5, 1, 2, 4], EVERY = [0, 0.5, 1, 2, 3], SWITCHES = ['tints', 'isobars', 'zones', 'track', 'danger'];

export function createBenchMode(shell) {
  const { panel, prefs } = shell, open = new Set(['working', 'layers', 'situation']);
  const layers = { tints: true, isobars: true, wind: 'flow', zones: true, track: true, danger: false };
  let world, situation = SITUATIONS[0], playing = false, rate = 0.5, hidden = false, card = { x: 0, y: 0, out: false }, follow = true, last = 0, painted = 0;

  function load(next = situation) {
    situation = next; setPlaying(false);
    const keep = world ? { tide: world.tide, error: world.error, every: world.every } : {};
    world = createWorld(situation, prefs.hemi, { seed: 7 + situation.hour, ...keep });
    if (situation.id !== 'voyage') run(world, 3);
    seatCard(); follow = true;
  }
  const tell = (kind, value) => {
    if (kind === 'obs') { if (card.out) seatCard(); fresh(); }
    else if (kind === 'gale') shell.say(t('note.gale' + value), value > 1);
    else if (kind === 'eyewall') shell.say(t('note.eyewall'), true);
  };
  const latest = () => world.log[world.log.length - 1];
  function seatCard() { const s = seatFor(world.hemi, latest()); card.x = s.x; card.y = s.y; }

  /* ---------- clock ---------- */

  function setPlaying(on) {
    playing = on;
    const b = panel.querySelector('[data-act="play"]');
    if (b) b.textContent = t(on ? 'act.pause' : 'act.play');
    if (on) { last = performance.now(); requestAnimationFrame(tick); }
  }
  function tick(now) {
    if (!playing || !shell.is('chart')) return;
    run(world, Math.min(0.1, (now - last) / 1000) * rate, tell); last = now;
    if (follow) frame();
    draw();
    if (now - painted > 200) { painted = now; live(); }
    requestAnimationFrame(tick);
  }
  function step(hours) { run(world, hours, tell); if (follow) frame(); draw(); live(); }

  /* ---------- chart ---------- */

  function frame(now) {
    const { ship, storm } = world;
    shell.chart.look(hidden ? [[ship.x, ship.y]] : [[ship.x, ship.y], [storm.x, storm.y]], { margin: hidden ? 260 : 130, least: 420, now });
  }
  function draw() {
    if (!shell.is('chart')) return;
    const read = readLog(world.log, world.hemi), now = instruments(world);
    const ahead = !hidden && (layers.track || layers.danger) ? forecast(world.storm, world.t) : null;
    shell.chart.show({
      hemi: world.hemi, ship: world.ship, moveable: true, series: read ? read.obs : [], now, swell: now.swell, sweep: read && read.enough && Math.abs(read.turn) >= 3 ? read : null,
      fixes: [], trail: world.trace.map(s => [s.ship.x, s.ship.y]), storm: hidden ? null : world.storm, layers, ahead,
      past: world.trace.filter((s, i) => i % 4 === 0).map(s => s.storm), card: card.out ? card : null, check: card.out ? checkSeat(world.hemi, card.x, card.y, latest()) : null, obs: latest()
    });
    shell.barograph.show(world);
    shell.instruments(world, now);
    shell.title(world);
    shell.cardbar('');
  }

  /* ---------- panel ---------- */

  const fold = (id, title, body) => `<details data-fold="${id}"${open.has(id) ? ' open' : ''}><summary>${title}</summary><div class="inside">${body}</div></details>`;
  const slider = (id, label, min, max, stepBy = 1) => `<label class="slider"><span>${label}</span><output id="o-${id}"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${stepBy}"></label>`;
  const tick2 = (id, label, on) => `<label class="tick"><input type="checkbox" id="${id}"${on ? ' checked' : ''}><span>${label}</span></label>`;

  function drawPanel() {
    if (!shell.is('chart')) return;
    render(panel, `<header><h1>${t('mode.chart')}</h1></header><p class="brief">${t('bench.brief')}</p>
      <p class="acts runbar">${button('play', t(playing ? 'act.pause' : 'act.play'), { kind: 'main' })}
        <select id="rate" aria-label="${t('bench.rate')}">${RATES.map(r => `<option value="${r}"${r === rate ? ' selected' : ''}>${num(r, r % 1 ? r === 0.25 ? 2 : 1 : 0)} ${t('unit.h')}/s</option>`).join('')}</select>
        ${button('hour', t('act.hour'))}${button('observe', t('act.takeObs'))}</p>
      ${fold('situation', t('bench.situation'), `<ul class="situations">${SITUATIONS.map(s => `<li><button type="button" data-act="load" data-v="${s.id}"${s.id === situation.id ? ' aria-current="true"' : ''}><b>${t('scn.' + s.id)}</b><i>${t('scn.' + s.id + '.d')}</i></button></li>`).join('')}</ul>`)}
      ${fold('working', t('bench.working'), '<div id="b-working"></div><div id="b-truth"></div>')}
      ${fold('ship', t('bench.ship'), `${slider('course', t('ship.course'), 0, 359)}${slider('speed', t('ship.speed'), 0, 20, 0.5)}
        <p class="acts">${button('hove', t('ship.hove'))}${button('full', t('ship.full'))}</p><p class="note" id="b-order"></p>
        <h3>${t('ship.put')}</h3><p class="acts">${['danger', 'nav', 'ahead'].map(z => button('put', t(`order.${z}.${world.hemi}`), { v: z })).join('')}</p><dl id="b-ship"></dl><p class="note">${t('ship.note')}</p>`)}
      ${fold('storm', t('bench.storm'), `${slider('pc', t('storm.pc'), 920, 1000)}${slider('rmax', t('storm.rmax'), 10, 60)}${slider('heading', t('storm.heading'), 0, 359)}${slider('advance', t('storm.speed'), 0, 25)}
        ${tick2('recurve', t('storm.recurve'), world.storm.recurve)}${slider('recurveAt', t('storm.recurveAt'), 0, 72)}<div id="b-storm"></div>
        ${tick2('tide', t('storm.tide'), world.tide)}${tick2('error', t('storm.error'), world.error)}<p class="note">${t('storm.model')}</p>`)}
      ${fold('layers', t('bench.layers'), `<div class="ticks">${SWITCHES.map(k => tick2('l-' + k, t('lay.' + k), layers[k])).join('')}${tick2('l-card', t('lay.card'), card.out)}${tick2('l-hidden', t('lay.hidden'), hidden)}</div>
        <label class="pick"><span>${t('lay.wind')}</span><select id="l-wind">${['flow', 'arrows', 'barbs', 'off'].map(k => `<option value="${k}"${layers.wind === k ? ' selected' : ''}>${t('lay.wind.' + k)}</option>`).join('')}</select></label>
        ${legend()}`)}
      ${fold('log', t('bench.log'), `<label class="pick"><span>${t('log.every')}</span><select id="every">${EVERY.map(k => `<option value="${k}"${world.every === k ? ' selected' : ''}>${k ? num(k, k % 1 ? 1 : 0) + ' ' + t('unit.h') : t('log.never')}</option>`).join('')}</select></label><div id="b-log"></div><p class="acts">${button('copy', t('log.copy'))}${button('wipe', t('log.wipe'))}</p>`)}`);
    sync(); fresh(); live();
  }
  const legend = () => `<p class="legend"><span>${t('lay.legend')}</span>${[34, 48, 64, 90].map((k, i) => `<i style="background:var(--shoal-${i + 1})">${k}</i>`).join('')}</p>`;

  const set = (id, value, words) => { const i = $(id); if (!i) return; if (document.activeElement !== i || !i.matches(':active')) i.value = value; $('o-' + id).textContent = words; };
  function sync() {
    const { ship, storm } = world;
    set('course', Math.round(ship.course) % 360, bearing(ship.course)); set('speed', ship.speed, num(ship.speed, 1) + ' kt');
    set('pc', storm.pc, storm.pc + ' hPa'); set('rmax', storm.rmax, storm.rmax + ' nm'); set('heading', Math.round(storm.heading) % 360, bearing(storm.heading)); set('advance', storm.base, storm.base + ' kt');
    set('recurveAt', storm.recurveAt, t('storm.after', { h: storm.recurveAt }));
  }
  const pair = (a, b, kind = '') => `<dt>${a}</dt><dd${kind ? ` class="${kind}"` : ''}>${b}</dd>`;
  /** Parts that change when an observation is logged. */
  function fresh() {
    if (!shell.is('chart') || !$('b-working')) return;
    render($('b-working'), workedSteps(world, { actions: a => `<p class="acts">${button('advise', t('s4.apply'), { v: a.zone, kind: 'main' })}</p>` }));
    $('b-log').innerHTML = logTable(world);
  }
  /** Parts that change all the time. */
  function live() {
    if (!shell.is('chart') || !$('b-truth')) return;
    const { ship, storm, order } = world, p = placeOf(storm, ship), cpa = closestApproach(storm, ship), now = instruments(world), rel = diff(now.from, ship.course);
    const enters = hidden ? null : hoursToDanger(dangerArea(storm, forecast(storm, world.t)), ship);
    $('b-truth').innerHTML = hidden ? `<p class="note">${t('truth.hidden')}</p>` : `<h3>${t('truth.title')}</h3><dl>
      ${pair(t('truth.zone'), t('zone.' + p.zone), zoneClass(p.zone))}${pair(t('truth.quad'), t(`quad.${p.right ? 'r' : 'l'}${p.front ? 'f' : 'r'}`))}${pair(t('truth.centre'), `${bearing(p.bearing)}, ${num(p.range)} nm`)}
      ${pair(t('truth.cpa'), t('truth.cpaV', { d: num(cpa.range), h: num(cpa.hours, 1) }))}${pair(t('truth.closest'), num(world.closest.range === Infinity ? p.range : world.closest.range) + ' nm')}${pair(t('truth.worst'), Math.round(Math.max(world.worst, now.kt)) + ' kt')}
      ${pair(t('truth.danger'), enters == null ? t('truth.clear') : enters === 0 ? t('truth.in') : t('truth.soon', { h: enters }), enters == null ? 'good' : 'bad')}</dl>`;
    $('b-ship').innerHTML = pair(t('ship.position'), position(world.hemi, ship.x, ship.y)) + pair(t('ship.through'), num(ship.through, 1) + ' kt') + pair(t('ship.relative'), `${Math.abs(Math.round(rel))}° ${windOn(rel)}`);
    $('b-order').textContent = order && RELATIVE[world.hemi][order.rule] && order.rule !== 'ahead' ? t('ship.held', { a: bearing(RELATIVE[world.hemi][order.rule]) }) : '';
    const peak = field(storm).peak, cat = saffirSimpson(peak), f = field(storm);
    $('b-storm').innerHTML = `<dl>${pair(t('storm.peak'), `${Math.round(peak)} kt`)}${pair(t('storm.class.' + world.hemi), t('class.' + stormClass(world.hemi, peak)))}${pair(t('storm.oneMinute'), `${Math.round(peak / 0.93)} kt${cat ? ', Saffir–Simpson ' + cat : ''}`)}</dl>
      <table class="radii"><thead><tr><th>${t('storm.radii')}</th><th>NE</th><th>SE</th><th>SW</th><th>NW</th></tr></thead><tbody>${[34, 50, 64].map(k => `<tr><td>${k} kt</td>${f.radii(k).map(r => `<td>${r ? Math.round(r / 5) * 5 : '–'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    sync();
  }
  const all = () => { draw(); fresh(); live(); };

  /* ---------- events ---------- */

  /* a ship that is moved by hand starts a new series */
  function newLeg() { world.leg++; observe(world); if (world.every) world.nextObs = world.t + world.every; }
  function order(rule, own) { giveOrder(world, rule, own); newLeg(); all(); }
  const acts = {
    play: () => setPlaying(!playing), hour: () => step(1),
    observe() { const m = observe(world); shell.say(t('say.obs', { p: num(m.p, 1), d: bearing(m.from), k: Math.round(m.kt) })); if (card.out) seatCard(); all(); },
    load(id) { load(SITUATIONS.find(s => s.id === id)); frame(); draw(); drawPanel(); },
    hove: () => order('hove'), full: () => order('own', { course: world.ship.course, speed: 15 }), put: z => order(z),
    advise(z) { order(z); shell.say(t('say.course', { c: bearing(world.ship.course) })); },
    copy() {
      const rows = ['time,hours,hPa,below_normal,wind_from,wind_kt,swell_from,position', ...world.log.map(m => [clock(world, m.t), m.t.toFixed(2), m.p.toFixed(1), fixed(1010 - m.p + m.tide, 1).replace('−', '-'), Math.round(m.from), Math.round(m.kt), m.swell == null ? '' : Math.round(m.swell), `"${position(world.hemi, m.x, m.y)}"`].join(','))];
      shell.copy(rows.join('\n'), 'say.copied');
    },
    wipe() { world.log = []; observe(world); all(); }
  };
  onAct(panel, (name, v) => { if (shell.is('chart') && acts[name]) acts[name](v); });
  const inputs = {
    course: v => { world.order = null; world.ship.course = norm(v); }, speed: v => { world.order = world.order && v ? world.order : null; world.ship.speed = v; },
    pc: v => { world.storm.pc = v; }, rmax: v => { world.storm.rmax = v; }, heading: v => { world.storm.heading = v; }, advance: v => { world.storm.base = world.storm.speed = v; }, recurveAt: v => { world.storm.recurveAt = v; }
  };
  panel.addEventListener('input', e => { if (shell.is('chart') && inputs[e.target.id]) { inputs[e.target.id](Number(e.target.value)); draw(); live(); } });
  panel.addEventListener('change', e => {
    if (!shell.is('chart')) return;
    const { id, checked, value } = e.target;
    if (id === 'course' || id === 'speed') { newLeg(); fresh(); }
    else if (id === 'recurve' || id === 'tide' || id === 'error') { (id === 'recurve' ? world.storm : world)[id] = checked; if (id === 'tide') acts.wipe(); draw(); }
    else if (id === 'rate') rate = Number(value);
    else if (id === 'every') { world.every = Number(value); world.nextObs = world.every ? world.t + world.every : Infinity; }
    else if (id === 'l-wind') { layers.wind = value; draw(); }
    else if (id === 'l-card') { card.out = checked; seatCard(); draw(); }
    else if (id === 'l-hidden') { hidden = checked; frame(); draw(); live(); }
    else if (id.startsWith('l-')) { layers[id.slice(2)] = checked; draw(); }
  });
  panel.addEventListener('toggle', e => { const id = e.target.dataset && e.target.dataset.fold; if (id && shell.is('chart')) open[e.target.open ? 'add' : 'delete'](id); }, true);

  return {
    enter() { if (!world) load(); frame(true); draw(); drawPanel(); },
    leave() { setPlaying(false); },
    hemisphere() { load(); frame(true); draw(); drawPanel(); },
    language() { draw(); drawPanel(); },
    ship(x, y, stage) { if (stage === 'end') { world.trace = world.trace.slice(-1); newLeg(); shell.say(t('say.shipMoved')); all(); } else { world.ship.x = x; world.ship.y = y; follow = false; draw(); live(); } },
    storm(x, y, stage) { if (stage === 'end') { world.trace = world.trace.slice(-1); newLeg(); shell.say(t('say.stormMoved')); all(); } else { world.storm.x = x; world.storm.y = y; follow = false; draw(); live(); } },
    card(x, y, stage) { if (stage !== 'end') Object.assign(card, within(latest(), x, y)); card.held = stage !== 'end'; draw(); },
    moved() { follow = false; },
    fit() { follow = true; frame(); },
    key(e) {
      if (e.code === 'Space') { setPlaying(!playing); return true; }
      if (e.key === 'ArrowRight') { step(1); return true; }
      if (e.key === 'o' || e.key === 'O') { acts.observe(); return true; }
      return false;
    }
  };
}
