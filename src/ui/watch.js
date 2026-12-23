/* Standing a watch. The storm is hidden: there is only the deck log, the barograph and the horn card.
   Observe, find the centre, call the side, give the order, and see at the end how it went. */

import { diff, norm, offset } from '../model/angles.js';
import { checkSeat, fallAt, readCard, within } from '../model/card.js';
import { centreBearing, fallOf, readLog } from '../model/method.js';
import { MAX_NUMBER, SITUATIONS, debrief, decide, numberedSituation, openWatch } from '../model/watches.js';
import { SEA_SPEED, giveOrder, observe, run, stateAt } from '../model/world.js';
import { t } from '../i18n/index.js';
import { button, onAct, render } from './dom.js';
import { bearing, num, windOn } from './format.js';
import { logTable, workedSteps } from './worked.js';

const ZONES = ['danger', 'nav', 'ahead', 'behind'], SHIFTS = ['veer', 'back', 'steady'], ORDERS = ['danger', 'nav', 'ahead', 'behind', 'hove', 'own'];
const TITLES = SITUATIONS.map(s => s.id);
const LAYERS = { tints: true, isobars: true, wind: 'flow', zones: false, track: false, danger: false };

export function createWatchMode(shell) {
  const { panel, prefs } = shell;
  let world, situation, phase, before, notes, fixes, card, call, own, decision, result, replay, hint, motion = null, revealed = 0, settled = false;

  /* ---------- starting ---------- */

  function start(next) {
    situation = next; stop();
    world = openWatch(situation, prefs.hemi);
    phase = 'observe'; notes = []; fixes = []; call = {}; own = { course: null, speed: SEA_SPEED }; decision = result = replay = null; hint = false; revealed = 0; settled = false;
    /* the card starts where a landsman would put it: straight up the wind */
    const first = world.log[0], [dx, dy] = offset(first.from, 190);
    card = { x: first.x + dx, y: first.y + dy, held: false, out: true };
    shell.address(situation.number ? `${situation.number}${prefs.hemi}` : '');
    frame(true); draw(); drawPanel(); panel.scrollTop = 0;
  }
  const byId = id => SITUATIONS.find(s => s.id === id);
  const numbered = n => numberedSituation(Math.min(MAX_NUMBER, Math.max(1, Math.round(n) || 1)));
  const anyWatch = () => numbered(1 + Math.floor(Math.random() * MAX_NUMBER));
  function following() {
    const i = TITLES.indexOf(situation.id);
    return i >= 0 && i < TITLES.length - 1 ? SITUATIONS[i + 1] : anyWatch();
  }
  const title = s => s.number ? t('watch.numbered', { n: s.number }) : t(`watch.${s.id}`);

  /* ---------- the clock ---------- */

  const tell = (kind, value) => {
    if (kind === 'obs') drawPanel();
    else if (kind === 'gale') { note('note.gale' + value); shell.say(t('note.gale' + value), value > 1); }
    else if (kind === 'eyewall') { note('note.eyewall'); shell.say(t('note.eyewall'), true); }
    else if (kind === 'across') note('note.across');
  };
  function note(key, values) { notes.push({ t: world.t, key, values }); }
  /* values may name other strings, so remarks change language with the page */
  const say = n => t(n.key, n.values && Object.fromEntries(Object.entries(n.values).map(([k, v]) => [k, v && v.key ? t(v.key) : v])));

  function stop() { if (motion) { cancelAnimationFrame(motion.id); motion = null; } }
  /** Run the clock for some hours, at a speed the eye can follow. */
  function sail(hours, perSecond, then) {
    if (motion) return;
    const finish = () => { motion = null; if (then) then(); if (phase !== 'debrief') drawPanel(); draw(); };
    if (shell.calm()) { run(world, hours, tell); finish(); return; }
    let left = hours, last = performance.now();
    motion = {};
    const step = now => {
      const dt = Math.min(left, Math.min(0.1, (now - last) / 1000) * perSecond);
      last = now; left -= dt;
      run(world, dt, tell); draw();
      if (left > 1e-6) motion.id = requestAnimationFrame(step); else finish();
    };
    motion.id = requestAnimationFrame(step);
    drawPanel();
  }
  const standOn = () => { hint = false; sail(1, 1, () => { if (phase === 'run' && world.t >= decision.until - 1e-6) finishWatch(); }); };
  const runOn = () => sail(Math.max(0.01, decision.until - world.t), 6, finishWatch);

  /* ---------- the card ---------- */

  const obs = () => world.log[world.log.length - 1];
  const seated = () => checkSeat(world.hemi, card.x, card.y, obs());
  function moveCard(x, y, stage) {
    if (stage === 'end') { card.held = false; settle(); draw(); return; }
    card.held = true; Object.assign(card, within(obs(), x, y));
    draw();
  }
  /** Close enough is let drop into place, the way a hand would. */
  function settle() {
    const s = seated();
    if (Math.abs(s.turn) <= 5 && Math.abs(Math.log(s.reach)) <= 0.14 && !s.want.offRim) { card.x = s.want.x; card.y = s.want.y; }
  }
  /** Move the card about the ship. Turning it changes only the wind it shows her, and moving it nearer or
      farther changes only the ring she is on, so the keys can match one and then the other. */
  function nudge(turn, reach) {
    const m = obs(), now = readCard(world.hemi, card.x, card.y, m.x, m.y), range = Math.max(12, now.range + reach);
    const [dx, dy] = offset(centreBearing(world.hemi, now.from + turn, fallAt(range)), range);
    Object.assign(card, within(m, m.x + dx, m.y + dy));
    draw();
  }
  function mark() {
    const m = obs(), at = readCard(world.hemi, card.x, card.y, m.x, m.y);
    fixes = fixes.filter(f => f.t !== m.t);
    fixes.push({ t: m.t, x: card.x, y: card.y, bearing: at.bearing, range: at.range, ship: { x: m.x, y: m.y } });
    shell.say(t('card.marked', { b: bearing(at.bearing), r: num(at.range) }));
    draw(); drawPanel();
  }
  const markedNow = () => { const m = obs(); return fixes.some(f => f.t === m.t && Math.hypot(f.x - card.x, f.y - card.y) < 1); };

  /* ---------- decisions ---------- */

  function heaveTo() { giveOrder(world, 'hove'); note('note.hove'); if (Math.abs(obs().t - world.t) > 0.01) observe(world); else obs().leg = world.leg; world.nextObs = world.t + 1; draw(); drawPanel(); }
  function carryOut() {
    const rule = call.order;
    if (!decision) decision = decide(world, { ...call });
    giveOrder(world, rule, { course: own.course == null ? world.ship.course : own.course, speed: own.speed });
    note(phase === 'reorder' ? 'note.reorder' : 'note.call', { shift: { key: 'shift.' + call.shift }, zone: { key: 'zone.' + call.zone }, order: { key: orderKey(rule) }, course: bearing(world.ship.course), speed: num(world.ship.speed) });
    phase = 'run'; card.out = false; hint = false;
    frame(); draw(); drawPanel();
  }
  const orderKey = o => ZONES.includes(o) && o !== 'behind' ? `order.${o}.${world.hemi}` : 'order.' + o;

  function finishWatch() {
    result = debrief(world, decision, fixes); phase = 'debrief';
    const r = prefs.record;
    r.stood++; if (result.shiftRight) r.shift++; if (result.sideRight) r.side++; if (result.orderRight || (result.orderRight === null && result.clear)) r.order++;
    shell.save();
    reveal();
  }
  /** The storm comes up on the sheet and the whole watch plays through once, to the closest approach. */
  function reveal() {
    const t0 = world.trace[0].t, t1 = result.yours.closest.t > decision.t + 0.5 ? result.yours.closest.t : decision.until;
    frame(); drawPanel(); showVerdict();
    if (shell.calm()) { revealed = 1; replay = t1; draw(); return; }
    const began = performance.now(), length = 5200;
    motion = {};
    const step = now => {
      const k = Math.min(1, (now - began) / length), ease = k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
      revealed = Math.min(1, (now - began) / 900); replay = t0 + (t1 - t0) * ease;
      draw();
      if (k < 1 && motion) motion.id = requestAnimationFrame(step); else motion = null;
    };
    motion.id = requestAnimationFrame(step);
  }

  /** Bring the verdict to the top of the panel, or the chart into view where the page itself scrolls. */
  function showVerdict() {
    const entry = panel.querySelector('.entry');
    if (panel.scrollHeight > panel.clientHeight + 4) panel.scrollTop = entry.offsetTop - panel.offsetTop; else scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------- chart ---------- */

  function frame(now) {
    if (phase === 'debrief') {
      const pts = [...fixes.map(f => [f.x, f.y]), ...result.yours.track, ...result.book.track, result.hove.track[0], ...world.trace.filter(s => s.t >= 0).map(s => [s.storm.x, s.storm.y]).filter((p, i, all) => i % 8 === 0 || i === all.length - 1)];
      shell.chart.look(pts, { margin: 60, now });
    } else shell.chart.look([[world.ship.x, world.ship.y]], { least: phase === 'run' ? 520 : 640, now });
  }
  const names = () => ({ series: readLog(world.log, world.hemi).obs, now: obs() });
  function draw() {
    if (!shell.is('watch')) return;
    const past = world.trace.map(s => s.storm), done = phase === 'debrief', at = done && replay != null ? stateAt(world, replay) : world, s = names();
    const then = done ? world.trace.reduce((a, b) => Math.abs(b.t - at.t) < Math.abs(a.t - at.t) ? b : a) : null;
    const cardOut = card.out && !done, check = cardOut ? seated() : null;
    if (phase === 'run' && motion) shell.chart.look([[world.ship.x, world.ship.y]], { least: 520 });
    shell.chart.show({
      hemi: world.hemi, ship: at.ship, series: done ? [] : s.series, now: done ? { from: then.from, kt: then.kt } : s.now, swell: done ? null : obs().swell,
      fixes, errors: done ? result.errors : null, trail: world.trace.map(q => [q.ship.x, q.ship.y]),
      storm: done ? at.storm : null, alpha: revealed, layers: { ...LAYERS, zones: settled },
      outcomes: done ? { ...result, storm: past.map(p => [p.x, p.y]) } : null,
      card: cardOut ? card : null, check, obs: obs()
    });
    shell.barograph.show(world, done ? replay : null, done);
    shell.instruments(world, done ? then : s.now);
    shell.title(world, done ? at.t : world.t);
    drawCardBar(check);
  }
  function drawCardBar(check) {
    if (phase === 'debrief' || phase === 'choose') { shell.cardbar(''); return; }
    if (!card.out) { shell.cardbar(button('card', t('card.lay'))); return; }
    const words = check.seated ? t(check.want.offRim ? 'card.seatedFar' : 'card.seated')
      : !check.windOk ? t('card.wind', { card: `${bearing(check.card.from)}`, wind: `${bearing(obs().from)}` })
      : t(check.want.offRim ? 'card.farther' : 'card.range', { card: num(check.card.fall, 1), fall: num(fallOf(obs()), 1) });
    shell.cardbar(`<p class="${check.seated ? 'seated' : ''}">${words}</p>${button('mark', t(markedNow() ? 'card.isMarked' : 'card.mark'), { kind: check.seated && !markedNow() ? 'main' : '', off: markedNow() || !!motion })}${button('card', t('card.away'))}`);
  }

  /* ---------- panel ---------- */

  const options = (name, list, label) => `<div class="options">${list.map(v => `<label><input type="radio" name="${name}" value="${v}" data-act="${name}" data-v="${v}"${call[name] === v ? ' checked' : ''}><span>${label(v)}</span></label>`).join('')}</div>`;

  function drawPanel() {
    if (!shell.is('watch')) return;
    if (phase === 'choose') { render(panel, chooser()); return; }
    const busy = !!motion, stay = panel.scrollHeight - panel.scrollTop - panel.clientHeight < 80;
    const head = `<header><h1>${title(situation)}</h1>${button('choose', t('watch.change'), { kind: 'quiet' })}</header><p class="brief">${situation.number ? t('brief.numbered') : t('brief.' + situation.id)}</p>`;
    const log = logTable(world, { notes: notes.map(n => ({ t: n.t, html: say(n) })), fixes });
    render(panel, `${head}${log}<section class="entry" aria-live="polite">${phase === 'observe' ? observing(busy) : phase === 'call' || phase === 'reorder' ? calling() : phase === 'run' ? running(busy) : debriefing()}</section>`);
    if (stay && phase !== 'debrief') panel.scrollTop = panel.scrollHeight;
  }

  function observing(busy) {
    const read = readLog(world.log, world.hemi), moving = world.ship.speed > 0;
    return `<p>${t(world.log.length < 2 ? 'obs.first' : read.enough && read.span >= 1.9 ? 'obs.ready' : 'obs.more', { n: read.obs.length, h: num(read.span, 0) })}</p>
      ${moving ? `<p class="warn">${t('obs.moving', { c: bearing(world.ship.course), v: num(world.ship.speed) })} ${button('heave', t('obs.heave'), { off: busy })}</p>` : ''}
      <p class="acts">${button('stand', t('act.stand'), { kind: 'main', off: busy })}${button('call', t('act.call'), { off: busy || !read.enough })}</p>
      <p class="hintline">${button('hint', t(hint ? 'act.hideHint' : 'act.hint'), { kind: 'link' })}</p>${hint ? workedSteps(world) : ''}`;
  }
  function calling() {
    const again = phase === 'reorder', ready = again ? call.order : call.shift && call.zone && call.order;
    return `<form>${again ? '' : `<fieldset><legend>${t('call.shift')}</legend>${options('shift', SHIFTS, v => t('shift.' + v))}</fieldset>
      <fieldset><legend>${t('call.zone')}</legend>${options('zone', ZONES, v => t('zone.' + v))}</fieldset>`}
      <fieldset><legend>${t('call.order')}</legend>${options('order', ORDERS, v => t(orderKey(v)))}
      ${call.order === 'own' ? `<p class="own"><label>${t('ship.course')} <input type="number" data-own="course" min="0" max="359" value="${Math.round(own.course == null ? world.ship.course : own.course)}"></label><label>${t('ship.speed')} <input type="number" data-own="speed" min="0" max="20" value="${own.speed}"></label></p>` : ''}</fieldset></form>
      <p class="acts">${button('carry', t('act.carry'), { kind: 'main', off: !ready })}${button('back', t(again ? 'act.cancel' : 'act.observe'))}</p>
      ${again ? '' : `<p class="hintline">${button('hint', t(hint ? 'act.hideHint' : 'act.hint'), { kind: 'link' })}</p>${hint ? workedSteps(world) : ''}`}`;
  }
  function running(busy) {
    const s = world.ship, w = obs();
    return `<p>${t('run.order', { order: t(orderKey(world.order.rule)), course: bearing(s.course), v: num(s.through, 1) })} ${s.speed ? t('run.wind', { a: Math.abs(Math.round(diff(w.from, s.course))), where: windOn(diff(w.from, s.course)) }) : ''}</p>
      <p class="acts">${button('stand', t('act.stand'), { kind: 'main', off: busy })}${button('runon', t('act.runon', { h: Math.max(1, Math.round(decision.until - world.t)) }), { off: busy })}${button('reorder', t('act.reorder'), { off: busy })}</p>`;
  }

  function debriefing() {
    const { yours, book, hove, errors } = result, p = decision.place, d = decision, storm = world.storm;
    const head = yours.closest.range < 1.5 * storm.rmax ? 'eyewall' : yours.closest.range < 50 ? 'close' : !yours.away ? 'ahead' : 'clear';
    const mark = (ok, words, open = 'mark.early') => `<li class="${ok === null ? 'open' : ok ? 'right' : 'wrong'}"><b>${t(ok === null ? open : ok ? 'mark.right' : 'mark.wrong')}</b> ${words}</li>`;
    const quad = t(`quad.${p.right ? 'r' : 'l'}${p.front ? 'f' : 'r'}`);
    const rows = [['trk.yours', yours], ['trk.book', book], ['trk.hove', hove]].map(([k, r]) => `<tr><th scope="row">${t(k)}</th><td>${num(r.closest.range)} nm</td><td>${Math.round(r.worst)} kt</td><td>${num(r.lowest)} hPa</td></tr>`).join('');
    const mean = errors.reduce((s, e) => s + Math.abs(e.turn), 0) / (errors.length || 1), off = errors.reduce((s, e) => s + e.miss, 0) / (errors.length || 1);
    return `<h2 class="${head === 'clear' ? 'good' : 'bad'}">${t('end.' + head, { d: num(yours.closest.range) })}</h2><p>${t(head === 'clear' && (!result.sideRight || result.orderRight === false) ? 'end.lucky.why' : `end.${head}.why`)}</p>
      <ul class="marks">
        ${mark(result.shiftRight, t(!d.shift ? 'end.noShift' : result.shiftRight && d.shift !== d.call.shift ? 'end.shiftKeen' : 'end.shift', { said: t('shift.' + d.call.shift), log: d.shift ? t('shift.' + d.shift) : '', h: num(d.observed, 0) }))}
        ${mark(result.sideRight, t('end.side', { said: t('zone.' + d.call.zone), was: t('zone.' + p.zone), quad, d: num(Math.abs(p.cross)) }))}
        ${mark(result.orderRight, t(d.call.order === 'own' ? 'end.own' : 'end.order', { said: t(orderKey(d.call.order)), rule: t(orderKey(p.zone)) }), d.call.order === 'own' ? 'mark.open' : undefined)}
      </ul>
      <table class="compare"><thead><tr><td></td><th>${t('end.closest')}</th><th>${t('end.worst')}</th><th>${t('end.lowest')}</th></tr></thead><tbody>${rows}</tbody></table>
      <p>${errors.length ? t(errors.length > 1 ? 'end.card' : 'end.card1', { n: errors.length, b: num(mean), r: num(off) }) : t('end.noCard')}</p>
      <p class="note">${t('end.replay')}</p>
      <p class="acts">${button('next', t('act.next'), { kind: 'main' })}${button('again', t('act.again'))}${button('mirror', t('act.mirror.' + (world.hemi === 'N' ? 'S' : 'N')))}</p>
      ${situation.number ? `<p class="note">${t('end.share', { n: situation.number })} ${shell.link() ? button('share', t('act.share'), { kind: 'link' }) : ''}</p>` : ''}`;
  }

  function chooser() {
    const r = prefs.record;
    return `<header><h1>${t('choose.title')}</h1>${button('return', t('choose.back'), { kind: 'quiet' })}</header>
      <ul class="watches">${SITUATIONS.map(s => `<li><button type="button" data-act="pick" data-v="${s.id}"${situation.id === s.id ? ' aria-current="true"' : ''}><b>${t('watch.' + s.id)}</b> <span>${t('watch.hours.' + s.id)}</span><i>${t('brief.' + s.id)}</i></button></li>`).join('')}</ul>
      <h2>${t('choose.numbered')}</h2><p>${t('choose.numberedText')}</p>
      <p class="acts"><label class="number">${t('choose.number')} <input type="number" id="watchNumber" min="1" max="${MAX_NUMBER}" value="${situation.number || ''}" placeholder="4812"></label>${button('number', t('choose.go'))}${button('any', t('choose.any'), { kind: 'main' })}</p>
      <h2>${t('choose.record')}</h2>
      ${r.stood ? `<dl><dt>${t('choose.stood')}</dt><dd>${r.stood}</dd><dt>${t('choose.shift')}</dt><dd>${r.shift}</dd><dt>${t('choose.side')}</dt><dd>${r.side}</dd><dt>${t('choose.order')}</dt><dd>${r.order}</dd></dl><p>${button('clear', t('choose.clear'), { kind: 'link' })}</p>` : `<p class="note">${t('choose.none')}</p>`}`;
  }

  /* ---------- events ---------- */

  const acts = {
    stand: standOn, runon: runOn, mark, heave: heaveTo, carry: carryOut,
    call() { phase = 'call'; hint = false; drawPanel(); panel.scrollTop = panel.scrollHeight; },
    back() { phase = phase === 'reorder' ? 'run' : 'observe'; drawPanel(); },
    reorder() { phase = 'reorder'; drawPanel(); },
    hint() { hint = !hint; drawPanel(); if (hint) panel.querySelector('.hintline').scrollIntoView({ block: 'start' }); },
    card() { card.out = !card.out; draw(); },
    choose() { stop(); if (phase !== 'choose') before = phase; phase = 'choose'; drawPanel(); panel.scrollTop = 0; draw(); },
    return() { phase = before; drawPanel(); draw(); },
    pick: id => start(byId(id)), any: () => start(anyWatch()), next: () => start(following()), again: () => start(situation),
    number: () => start(numbered(Number(document.getElementById('watchNumber').value) || 1)),
    mirror: () => shell.setHemisphere(world.hemi === 'N' ? 'S' : 'N'),
    clear() { Object.keys(prefs.record).forEach(k => { prefs.record[k] = 0; }); shell.save(); drawPanel(); },
    share: () => shell.copy(shell.link(), 'say.link')
  };
  const act = (name, v) => { if (shell.is('watch') && acts[name]) acts[name](v); };
  onAct(panel, act);
  panel.addEventListener('change', e => {
    if (!shell.is('watch')) return;
    if (e.target.dataset.own) own[e.target.dataset.own] = e.target.dataset.own === 'course' ? norm(Number(e.target.value)) : Math.max(0, Math.min(20, Number(e.target.value)));
    else if (e.target.type === 'radio') { call[e.target.name] = e.target.value; drawPanel(); }
  });
  panel.addEventListener('submit', e => e.preventDefault());

  return {
    act,
    enter() { if (!world) return; frame(true); draw(); drawPanel(); },
    leave() { stop(); if (phase === 'debrief') { revealed = 1; settled = true; } },
    begin(number) { start(number ? numbered(number) : SITUATIONS[0]); },
    hemisphere() { start(situation); },
    language() { draw(); drawPanel(); },
    card: moveCard,
    scrub(time) { stop(); revealed = 1; replay = time; draw(); },
    fit() { frame(); },
    key(e) {
      if (phase === 'choose') return false;
      if (e.code === 'Space') { if (phase === 'observe' || phase === 'run') standOn(); return true; }
      if (phase === 'debrief') {
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { this.scrub(Math.max(0, Math.min(world.t, (replay == null ? world.t : replay) + (e.key === 'ArrowLeft' ? -0.5 : 0.5)))); return true; }
        return false;
      }
      if (!card.out) return false;
      const by = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
      if (by) { nudge(...by); return true; }
      if ((e.key === 'm' || e.key === 'M') && !markedNow()) { mark(); return true; }
      return false;
    }
  };
}
