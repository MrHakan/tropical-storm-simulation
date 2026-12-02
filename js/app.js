/* Interface: instrument console, the four-step assessment, drills, log and settings. */
(function (root) {
'use strict';
const TRS = root.TRS, E = TRS.engine, I = TRS.i18n, t = I.t;
const { DEG, PN, REL, clamp, n360, dA, bft } = E;
const $ = id => document.getElementById(id);

/* ---------- state ---------- */
const ui = { hidden: false, lockShip: false, lay: { heat: true, iso: true, wind: 1, zones: true, track: true, danger: false }, drill: null, score: { ok: 0, n: 0 }, applied: false };
let S = null, ANA = null, ADV = null, running = false, rate = 0.5, chartsDirty = true, lastStormT = -1;

const store = {
  load() { try { return JSON.parse(localStorage.getItem('trs') || '{}') || {}; } catch (e) { return {}; } },
  save() { try { localStorage.setItem('trs', JSON.stringify({ lang: I.lang, hemi: S.hemi, score: ui.score })); } catch (e) { /* private mode: nothing to keep */ } }
};

/* ---------- formatting ---------- */
const pad = n => String(n).padStart(2, '0');
const fx = (v, d = 1) => { const s = Math.abs(v).toFixed(d); return I.num((v < 0 && +s !== 0 ? '−' : '') + s); };
const sg = (v, d = 1) => (v > 0 && +Math.abs(v).toFixed(d) !== 0 ? '+' : '') + fx(v, d);
const f3 = a => String(Math.round(n360(a)) % 360).padStart(3, '0') + '°';
const P16 = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const pt = a => P16[Math.round(n360(a) / 22.5) % 16];
function tparts(time) { const tm = Math.round((S.startH + time) * 60); return { d: Math.floor(tm / 1440) + 1, hh: Math.floor(tm / 60) % 24, mm: tm % 60 }; }
const clk = time => { const p = tparts(time); return (p.d > 1 ? 'D' + p.d + ' ' : '') + pad(p.hh) + ':' + pad(p.mm); };
function ll(x, y) {
  const b = E.BASE[S.hemi], cl = Math.cos(b.lat * DEG), la = b.lat + y / 60, lo = b.lon + x / (60 * cl);
  const f = (v, p, n, w) => { const a = Math.abs(v), d = Math.floor(a); return String(d).padStart(w, '0') + '°' + ((a - d) * 60).toFixed(1).padStart(4, '0') + "'" + (v >= 0 ? p : n); };
  return f(la, 'N', 'S', 2) + ' ' + f(lo, 'E', 'W', 3);
}
const zoneClass = z => ({ danger: 'z-danger', nav: 'z-nav', ahead: 'z-path', behind: 'z-path' }[z] || '');
const zoneColour = z => ({ danger: '#ff6a5c', nav: '#5fe0a0', ahead: '#f5b83d', behind: '#f5b83d' }[z] || '#9db2c9');
const windColour = k => k >= 64 ? '#ff6a5c' : k >= 48 ? '#f0812e' : k >= 34 ? '#f5b83d' : '';
/* where the relative wind lies, in words */
function relWords(rl) {
  const a = Math.abs(rl), s = rl >= 0 ? 's' : 'p';
  return a < 6 ? t('rel.ahead') : a > 174 ? t('rel.astern') : t((a < 80 ? 'rel.bow.' : a <= 100 ? 'rel.beam.' : 'rel.quarter.') + s);
}

/* ---------- toast ---------- */
let toastTimer = 0;
function toast(msg, warn) {
  const e = $('toast');
  e.textContent = msg; e.className = 'toast on' + (warn ? ' warn' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { e.className = 'toast'; }, 2800);
}

/* ---------- chart ---------- */
const chart = TRS.chart.create({
  canvas: $('map'), ui,
  onCam: syncChips,
  onMoved(kind) { toast(t(kind === 'ship' ? 'toast.shipMoved' : 'toast.stormMoved')); }
});

/* ---------- console graphics ---------- */
const xy = (b, r) => [(r * Math.sin(b * DEG)).toFixed(1), (-r * Math.cos(b * DEG)).toFixed(1)];

/* The wind-shift rose. The needle blows in from the direction the wind comes from; dots are the logged
   directions of the last 3 h; the outer arc sweeps from the first to the last of them, clockwise for
   veering and anticlockwise for backing. */
function renderRose(w) {
  let h = '<svg viewBox="-55 -55 110 110"><circle r="41" fill="#0b1a2b" stroke="#2a4b70" stroke-width="1.5"/>';
  for (let b = 0; b < 360; b += 30) { const [x1, y1] = xy(b, 41), [x2, y2] = xy(b, b % 90 ? 37 : 34.5); h += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#9db2c9" stroke-width="${b % 90 ? 1 : 1.6}"/>`; }
  ['N', 'E', 'S', 'W'].forEach((c, i) => { const [x, y] = xy(i * 90, 26.5); h += `<text x="${x}" y="${y}" dy="3.8" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="11" fill="${i ? '#9db2c9' : '#eaf1f8'}">${c}</text>`; });
  const a = ANA;
  if (a && a.win) a.win.forEach((m, i) => { const [x, y] = xy(m.from, 41); h += `<circle cx="${x}" cy="${y}" r="3" fill="#5fd8ff" opacity="${(0.35 + 0.65 * (i + 1) / a.win.length).toFixed(2)}"/>`; });
  if (a && !a.short && Math.abs(a.dCh) >= 2) {
    const col = zoneColour(a.zone), d = clamp(a.dCh, -340, 340), a1 = a.last.from, a0 = a1 - d, R = 49.5;
    const [x0, y0] = xy(a0, R), [x1, y1] = xy(a1, R), cw = d > 0;
    h += `<path d="M${x0} ${y0}A${R} ${R} 0 ${Math.abs(d) > 180 ? 1 : 0} ${cw ? 1 : 0} ${x1} ${y1}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="butt"/>`;
    /* arrowhead along the tangent at the end of the sweep */
    const s = cw ? 1 : -1, tx = s * Math.cos(a1 * DEG), ty = s * Math.sin(a1 * DEG), nx = Math.sin(a1 * DEG), ny = -Math.cos(a1 * DEG);
    const X = +x1, Y = +y1, p = (u, v) => `${(X + tx * u + nx * v).toFixed(1)},${(Y + ty * u + ny * v).toFixed(1)}`;
    h += `<polygon points="${p(7, 0)} ${p(-2.5, 6)} ${p(-2.5, -6)}" fill="${col}"/>`;
  }
  h += `<g transform="rotate(${w.from.toFixed(1)})"><line x1="0" y1="-39" x2="0" y2="-10" stroke="#eaf1f8" stroke-width="3.2" stroke-linecap="round"/><path d="M-6-14L0-3L6-14Z" fill="#eaf1f8"/></g><circle r="2" fill="#eaf1f8"/></svg>`;
  $('rose').innerHTML = h;
}

/* Own ship from above, bow up, with the relative wind blowing in and, once an action is advised,
   the sector the rule wants the wind in. */
function renderHelm(w) {
  const sh = S.sh, rl = dA(w.from, sh.c);
  let h = '<svg viewBox="-56 -56 112 112"><circle r="46" fill="#0b1a2b" stroke="#2a4b70" stroke-width="1.5"/>';
  let onTarget = false;
  if (ADV && ADV.rel != null) {
    const r = ADV.rel, [x1, y1] = xy(r - 13, 46), [x2, y2] = xy(r + 13, 46), [x3, y3] = xy(r + 13, 26), [x4, y4] = xy(r - 13, 26);
    onTarget = Math.abs(dA(n360(rl), r)) <= 13;
    h += `<path d="M${x1} ${y1}A46 46 0 0 1 ${x2} ${y2}L${x3} ${y3}A26 26 0 0 0 ${x4} ${y4}Z" fill="${onTarget ? 'rgba(95,224,160,.3)' : 'rgba(95,216,255,.22)'}" stroke="${onTarget ? '#5fe0a0' : '#5fd8ff'}" stroke-width="1.2"/>`;
  }
  h += '<path d="M0-24C7-15 8.5-8 8.5 0L7.5 22L-7.5 22L-8.5 0C-8.5-8-7-15 0-24Z" fill="#eaf1f8" stroke="#0a2a3d" stroke-width="1.5"/><line x1="0" y1="-24" x2="0" y2="-36" stroke="#9db2c9" stroke-width="1.2" stroke-dasharray="2 2"/>';
  const col = onTarget ? '#5fe0a0' : '#5fd8ff';
  h += `<g transform="rotate(${rl.toFixed(1)})"><line x1="0" y1="-46" x2="0" y2="-31" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/><path d="M-5.5-33L0-24L5.5-33Z" fill="${col}"/></g></svg>`;
  $('helm').innerHTML = h;
  return rl;
}

function fitCanvas(c) {
  const r = c.getBoundingClientRect();
  if (!r.width) return null;
  const d = Math.min(2, root.devicePixelRatio || 1), x = c.getContext('2d');
  c.width = Math.round(r.width * d); c.height = Math.round(r.height * d);
  x.setTransform(d, 0, 0, d, 0, 0);
  return { x, w: r.width, h: r.height };
}
/* barograph strip: the last 12 h of pressure */
function renderSpark() {
  const f = fitCanvas($('spark'));
  if (!f) return;
  const { x, w, h } = f, t1 = S.t, t0 = Math.max(S.baro.length ? S.baro[0].t : 0, t1 - 12), pts = S.baro.filter(s => s.t >= t0 - 1e-6);
  if (pts.length < 2 || t1 - t0 < 0.2) return;
  let lo = Math.min(...pts.map(s => s.p)), hi = Math.max(...pts.map(s => s.p));
  const padv = Math.max(1.5, (hi - lo) * .15); lo -= padv; hi += padv;
  const X = tt => 2 + (tt - t0) / (t1 - t0) * (w - 8), Y = v => 3 + (hi - v) / (hi - lo) * (h - 6);
  x.strokeStyle = 'rgba(157,178,201,.18)'; x.lineWidth = 1;
  for (let p = Math.ceil(lo / 2) * 2; p < hi; p += 2) { const yy = Math.round(Y(p)) + .5; x.beginPath(); x.moveTo(0, yy); x.lineTo(w, yy); x.stroke(); }
  x.strokeStyle = '#eaf1f8'; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath();
  pts.forEach((s, i) => { const xx = X(s.t), yy = Y(s.p); if (i) x.lineTo(xx, yy); else x.moveTo(xx, yy); });
  x.stroke();
  const last = pts[pts.length - 1];
  x.fillStyle = '#5fd8ff'; x.beginPath(); x.arc(X(last.t), Y(last.p), 3.2, 0, 7); x.fill();
}

/* ---------- log charts ---------- */
function plot(c, k) {
  const f = fitCanvas(c);
  if (!f) return;
  const { x, w, h } = f;
  x.font = '500 11.5px "IBM Plex Mono", monospace'; x.fillStyle = '#9db2c9';
  const t1 = S.t, t0 = Math.max(S.baro.length ? S.baro[0].t : 0, t1 - 36), pts = S.baro.filter(s => s.t >= t0 - 1e-6);
  if (pts.length < 2 || t1 - t0 < 0.2) { x.font = '400 15px "Barlow Semi Condensed", sans-serif'; x.textAlign = 'center'; x.fillText(t('log.wait'), w / 2, h / 2); return; }
  let ys;
  if (k === 'p') ys = pts.map(s => s.p);
  else { ys = [pts[0].d]; for (let i = 1; i < pts.length; i++) ys.push(ys[i - 1] + dA(pts[i].d, pts[i - 1].d)); }
  let lo = Math.min(...ys), hi = Math.max(...ys);
  const pd = k === 'p' ? Math.max(1, (hi - lo) * .15) : Math.max(10, (hi - lo) * .15); lo -= pd; hi += pd;
  const ml = 48, mr = 10, mt = 10, mb = 22, X = tt => ml + (tt - t0) / (t1 - t0) * (w - ml - mr), Y = v => mt + (hi - v) / (hi - lo) * (h - mt - mb);
  x.strokeStyle = 'rgba(157,178,201,.16)'; x.lineWidth = 1; x.textAlign = 'right'; x.textBaseline = 'middle';
  for (let i = 0; i <= 3; i++) { const v = lo + (hi - lo) * i / 3, yy = Y(v); x.beginPath(); x.moveTo(ml, yy); x.lineTo(w - mr, yy); x.stroke(); x.fillText(k === 'p' ? fx(v, 0) : f3(v), ml - 6, yy); }
  x.textAlign = 'center'; x.textBaseline = 'top';
  const sp = t1 - t0, stp = sp > 24 ? 6 : sp > 8 ? 2 : 1;
  for (let tt = Math.ceil(t0 / stp) * stp; tt <= t1 + 1e-6; tt += stp) { const xx = X(tt); if (xx > ml + 12 && xx < w - mr - 12) x.fillText(clk(tt).slice(-5), xx, h - mb + 5); }
  x.strokeStyle = '#eaf1f8'; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath();
  pts.forEach((s, i) => { const xx = X(s.t), yy = Y(ys[i]); if (i) x.lineTo(xx, yy); else x.moveTo(xx, yy); });
  x.stroke();
  x.fillStyle = '#5fd8ff';
  S.log.filter(m => m.t >= t0).forEach(m => {
    let j = 0; while (j < pts.length - 1 && pts[j].t < m.t - 1e-6) j++;
    const v = k === 'p' ? m.p : ys[j] + dA(m.from, pts[j].d);
    x.beginPath(); x.arc(X(m.t), Y(v), 3.2, 0, 7); x.fill();
  });
}
function drawCharts() {
  renderSpark();
  if (!$('p-log').hidden) { plot($('cP'), 'p'); plot($('cD'), 'd'); }
  chartsDirty = false;
}

/* ---------- assessment ---------- */
function bbRows(m) {
  const e = E.centreEst(m);
  return `<dt>${t('s3.bb')}</dt><dd>≈ ${f3(e.c)}</dd><dt>${t('s3.ang')}</dt><dd>${t('s3.pts.' + S.hemi, { p: fx(e.a / 11.25, 1) })}</dd>` +
    (m.sw != null ? `<dt>${t('s3.swell')}</dt><dd>${f3(m.sw)} ${pt(m.sw)}</dd>` : '');
}
function renderSteps() {
  const a = ANA, H = S.hemi, full = a && !a.short;
  const step = (cls, title, body) => `<li class="step ${cls}"><h3>${title}</h3>${body}</li>`;
  let h = '';

  /* 1 observe */
  let b1 = !a ? `<p>${t('s1.none')}</p>` : a.short ? `<p>${t('s1.short', { n: a.win.length, h: fx(a.last.t - a.win[0].t, 1) })}</p>` : `<p>${t('s1.ok', { n: a.n, h: fx(a.span, 1) })}</p>`;
  if (full && a.moved > 6) b1 += `<p class="bad">${t('s1.moved', { d: fx(a.moved, 0) })}</p>`;
  h += step(full ? 'done' : '', t('s1.title'), b1);

  /* 2 wind shift → semicircle */
  if (!full) h += step('wait', t('s2.title'), `<p>${t('s2.wait')}</p>`);
  else {
    const d = Math.abs(Math.round(a.dCh)), v = { a: f3(a.last.from - a.dCh), b: f3(a.last.from), d, h: fx(a.span, 1) };
    const why = a.shift === 'steady' ? t('s2.' + a.zone) : t('s2.' + a.shift + '.' + H);
    h += step(a.zone !== 'unknown' ? 'done' : '', t('s2.title'),
      `<p>${t('s2.' + a.shift, v)}</p><p class="verdict ${zoneClass(a.zone)}">${t('zone.' + a.zone)}</p><p>${why}</p>
       <dl class="kv"><dt>${t('s2.shift', { h: fx(a.span, 1) })}</dt><dd>${sg(a.dCh, 0)}°</dd><dt>${t('s2.pch', { h: fx(a.span, 1) })}</dt><dd>${sg(a.pCh, 1)} hPa</dd></dl>`);
  }

  /* 3 centre */
  if (!a) h += step('wait', t('s3.title'), `<p>${t('s3.wait')}</p>`);
  else if (a.short) h += step('done', t('s3.title'), `<dl class="kv">${bbRows(a.last)}</dl>`);
  else {
    const dev = a.last.p - E.diur(a.last.t) - PN, ph = E.phaseOf(a.rate);
    h += step('done', t('s3.title'),
      `<dl class="kv">${bbRows(a.last)}<dt>${t('s3.below')}</dt><dd>${sg(dev, 1)} hPa</dd><dt>${t('s3.rate')}</dt><dd>${sg(a.rate, 1)} hPa/h</dd>${ph ? `<dt>${t('s3.phase.' + ph[1])}</dt><dd>≈ ${ph[2]} nm</dd>` : ''}</dl>
       <p class="note">${t(dev <= -5 ? 's3.dev5' : dev <= -3 ? 's3.dev3' : 's3.dev0')} ${t('s3.swellNote')} ${t('s3.corr')}</p>`);
  }

  /* 4 action */
  if (!ADV) h += step('wait', t('s4.title'), `<p>${t('s4.wait')}</p>`);
  else {
    h += step(ui.applied ? 'done' : '', t('s4.title'),
      `<p class="${ADV.act ? 'bad' : 'note'}">${t(ADV.act ? 's4.act' : 's4.notyet')}</p><p>${t('s4.' + ADV.zone + '.' + H)}</p>
       <p class="steer">${t('s4.course')}<b>${f3(ADV.course)}</b></p>
       <div class="row"><button class="btn own" data-act="apply" data-c="${Math.round(ADV.course) % 360}">${t('s4.apply')}</button>${ADV.keep ? `<button class="btn" data-act="rule" data-z="${ADV.zone}">${t(S.rule ? 's4.stop' : 's4.keep')}</button>` : ''}</div>
       <p class="note">${t('s4.note')}</p>`);
  }
  $('stepsOut').innerHTML = h;
}
function reanalyse() {
  ANA = E.analyze(); ADV = E.advice(ANA);
  renderSteps(); renderLog(); chartsDirty = true;
}

const quadName = tr => t('quad.' + (tr.right ? 'r' : 'l') + (tr.front ? 'f' : 'r')) + (tr.front && tr.danger ? t('quad.dq') : '');
function renderTruth() {
  const e = $('truthOut');
  if (ui.hidden) { e.innerHTML = ui.drill ? '' : `<p class="note">${t('truth.hidden')}</p>`; return; }
  const tr = E.truth(), d = E.dangerEntry(), L = S.log;
  let rows = `<dt>${t('truth.zone')}</dt><dd class="${zoneClass(tr.zone)}">${t('zone.' + tr.zone)}</dd><dt>${t('truth.quad')}</dt><dd>${quadName(tr)}</dd>
    <dt>${t('truth.centre')}</dt><dd>${f3(tr.brg)} · ${fx(tr.dist, 0)} nm</dd><dt>${t('truth.cpa')}</dt><dd>${t('truth.cpaV', { d: fx(tr.cpa, 0), h: fx(tr.tc, 1) })}</dd>
    <dt>${t('truth.minR')}</dt><dd>${fx(S.minR, 0)} nm</dd><dt>${t('truth.maxW')}</dt><dd>${Math.round(S.maxW)} kt</dd>`;
  if (L.length && S.t - L[L.length - 1].t < 0.26) rows += `<dt>${t('truth.bbErr')}</dt><dd>${sg(dA(E.centreEst(L[L.length - 1]).c, tr.brg), 0)}°</dd>`;
  if (d) rows += `<dt>${t('truth.da')}</dt><dd>${d.h === 0 ? `<span class="bad">${t('truth.da.in')}</span>` : d.h ? `<span class="bad">${t('truth.da.soon', { h: d.h })}</span>` : `<span class="ok">${t('truth.da.clear')}</span>`}</dd>`;
  e.innerHTML = `<div class="card"><h3>${t('truth.title')}</h3><dl class="kv">${rows}</dl></div>`;
}

/* ---------- drills ---------- */
const ZONES = ['danger', 'nav', 'ahead', 'behind'];
const actionLabel = z => t(z === 'behind' ? 'drill.a.behind' : 'drill.a.' + z + '.' + S.hemi);
/* answers accepted for where the ship is: the exact zone, plus the neighbouring one close to a boundary */
function acceptable(tr) {
  const ok = new Set([tr.zone]);
  if (tr.onPath) ok.add(tr.danger ? 'danger' : 'nav');
  if (Math.abs(tr.cross) < 40) ok.add(tr.front ? 'ahead' : 'behind');
  return ok;
}
function renderDrill() {
  const e = $('drillOut'), d = ui.drill;
  if (!d) { e.innerHTML = ''; return; }
  const opts = (attr, label) => `<div class="qz">${ZONES.map(z => `<button class="btn" data-${attr}="${z}">${label(z)}</button>`).join('')}</div>`;
  let h = `<div class="card feature"><h3>${t('drill.card')} · ${t('dr.score')} ${ui.score.ok}/${ui.score.n}</h3>`;
  if (d.stage === 1) h += `<p><b>${t('drill.q1')}</b></p><p class="note">${t('drill.q1note')}</p>${opts('q1', z => t('zone.' + z))}<div class="row"><button class="btn ghost" data-act="giveup">${t('drill.reveal')}</button></div>`;
  else {
    h += `<p class="${d.ok1 ? 'ok' : 'bad'}">${t(d.ok1 ? 'drill.right' : 'drill.wrong')} <span class="note">${d.fb1}</span></p>`;
    if (d.stage === 2) h += `<p><b>${t('drill.q2')}</b></p>${opts('q2', actionLabel)}`;
    else h += `<p class="${d.ok2 ? 'ok' : 'bad'}">${t(d.ok2 ? 'drill.right' : 'drill.wrong')} <span class="note">${d.fb2}</span></p><p>${t('drill.done', { pts: (d.ok1 ? 1 : 0) + (d.ok2 ? 1 : 0) })}</p>${d.early ? `<p class="note">${d.early}</p>` : ''}<div class="row"><button class="btn own" data-act="next">${t('drill.next')}</button></div>`;
  }
  e.innerHTML = h + '</div>';
}
function startDrill() {
  S = E.load(E.randomSpec(), S.hemi, S, 0);
  ui.drill = { stage: 1 }; ui.hidden = true; ui.lockShip = true; ui.applied = false;
  afterLoad();
  selectTab('p-ana'); root.scrollTo(0, 0);
  toast(t('toast.drill'));
}
function endDrill(reveal) {
  ui.drill = null; ui.lockShip = false;
  if (reveal) ui.hidden = false;
  syncUI(); renderDrill(); renderTruth();
}
function answerDrill(stage, z) {
  const d = ui.drill, tr = E.truth();
  if (stage === 1) {
    d.ok = acceptable(tr); d.zone = tr.zone; d.ok1 = d.ok.has(z);
    d.fb1 = t('drill.fb1', { zone: t('zone.' + tr.zone), quad: t('quad.' + (tr.right ? 'r' : 'l') + (tr.front ? 'f' : 'r')), brg: f3(tr.brg), dist: fx(tr.dist, 0) });
    const span = ANA && !ANA.short ? ANA.span : ANA ? ANA.last.t - ANA.win[0].t : 0;
    d.early = span < 1.9 ? t('drill.early', { h: fx(span, 1) }) : '';
    d.stage = 2;
  } else {
    d.ok2 = d.ok.has(z);
    d.fb2 = t('drill.fb2', { zone: t('zone.' + d.zone), act: actionLabel(d.zone) });
    d.stage = 3;
    ui.score.n += 2; ui.score.ok += (d.ok1 ? 1 : 0) + (d.ok2 ? 1 : 0);
    ui.hidden = false; ui.lockShip = false;
    store.save(); syncUI(); renderTruth();
  }
  renderDrill();
}

/* ---------- log ---------- */
function renderLog() {
  const L = S.log, s0 = Math.max(0, L.length - 80), N = S.hemi === 'N';
  let h = '';
  for (let i = L.length - 1; i >= s0; i--) {
    const m = L[i], pv = L[i - 1], dd = pv ? dA(m.from, pv.from) : null, dp = pv ? m.p - pv.p : null;
    const still = dd == null || Math.abs(dd) < 3;
    const sh = dd == null ? '—' : still ? t('log.steady') : t(dd > 0 ? 'log.veer' : 'log.back') + ' ' + sg(dd, 0) + '°';
    h += `<tr><td>${clk(m.t)}</td><td>${fx(m.p, 1)}</td><td>${dp == null ? '—' : sg(dp, 1)}</td><td>${f3(m.from)} ${pt(m.from)}</td><td>${Math.round(m.kt)}</td><td>${bft(m.kt)}</td><td class="${still ? '' : (dd > 0) === N ? 'dz' : 'nz'}">${sh}</td><td>${m.sw == null ? '—' : f3(m.sw)}</td></tr>`;
  }
  $('logBody').innerHTML = h || `<tr><td colspan="8">${t('log.empty')}</td></tr>`;
  $('logN').textContent = L.length;
}

/* ---------- ship and storm panels ---------- */
function renderStorm() {
  const v = E.vmx(), ss = E.saffir();
  const rows = [34, 50, 64].map(k => `<tr><td>${k} kt</td>${E.radii(k).map(r => `<td>${r ? Math.round(r / 5) * 5 : '—'}</td>`).join('')}</tr>`).join('');
  $('stInfo').innerHTML = `<dl class="kv"><dt>${t('storm.vmax')}</dt><dd>≈ ${Math.round(v)} kt · Bft ${bft(v)}</dd><dt>${t('storm.class.' + S.hemi)}</dt><dd>${t('cls.' + E.classKey())}</dd><dt>${t('storm.v1')}</dt><dd>≈ ${Math.round(v / 0.93)} kt${ss ? ' · Saffir–Simpson ' + ss : ''}</dd></dl>
    <div class="scroll"><table class="rad"><thead><tr><th>${t('storm.radii')}</th><th>NE</th><th>SE</th><th>SW</th><th>NW</th></tr></thead><tbody>${rows}</tbody></table></div>
    <p class="note">${t('storm.radiiNote')}</p>`;
}
function outs() {
  $('crsO').textContent = f3(S.sh.c); $('spdO').textContent = fx(S.sh.v, 1) + ' kt'; $('pcO').textContent = S.st.pc + ' hPa'; $('rmaxO').textContent = S.st.rmax + ' nm';
  $('hdO').textContent = f3(S.st.hd); $('svO').textContent = S.st.base + ' kt'; $('recAtO').textContent = 'T+' + S.st.recAt + ' ' + t('unit.h');
  renderStorm();
  $('ruleCard').hidden = !S.rule;
  if (S.rule) $('ruleTxt').textContent = t('ship.rule', { a: f3(REL[S.hemi][S.rule]), where: t('rel.' + (S.rule === 'nav' ? 'quarter.' : 'bow.') + (S.hemi === 'N' ? 's' : 'p')) });
  $('putRow').innerHTML = ['danger', 'nav', 'ahead'].map(z => `<button class="btn" data-put="${z}">${t('ship.put.' + z + (S.hemi === 'S' ? '.S' : ''))}</button>`).join('');
}
function syncChips() {
  document.querySelectorAll('#layers button').forEach(b => {
    const k = b.dataset.k;
    if (k === 'wind') { b.textContent = t('lay.wind' + ui.lay.wind); b.setAttribute('aria-pressed', ui.lay.wind > 0); }
    else if (k === 'hidden') b.setAttribute('aria-pressed', ui.hidden);
    else if (k === 'cam') { b.textContent = t('cam.' + chart.cam.mode); b.setAttribute('aria-pressed', 'false'); }
    else b.setAttribute('aria-pressed', !!ui.lay[k]);
  });
}
function syncUI() {
  $('hN').setAttribute('aria-pressed', S.hemi === 'N'); $('hS').setAttribute('aria-pressed', S.hemi === 'S');
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === I.lang));
  $('play').textContent = t(running ? 'pause' : 'play');
  $('crs').value = Math.round(S.sh.c); $('spd').value = S.sh.v; $('pc').value = S.st.pc; $('rmax').value = S.st.rmax; $('hd').value = Math.round(S.st.hd); $('sv').value = S.st.base;
  $('rec').checked = S.st.recurve; $('recAt').value = S.st.recAt; $('diur').checked = S.diurnal; $('noise').checked = S.noise;
  $('auto').checked = S.auto; $('autoInt').value = String(S.autoInt); $('hidChk').checked = ui.hidden;
  $('scoreO').textContent = ui.score.ok + '/' + ui.score.n;
  document.querySelectorAll('#scnList button').forEach(b => b.setAttribute('aria-current', b.dataset.id === S.scen));
  const rules = $('rules'); if (rules) rules.dataset.h = S.hemi;
  outs(); syncChips();
}

/* ---------- live readouts, five times a second ---------- */
function renderLive() {
  const sh = S.sh, w = E.wind(sh.x, sh.y), p = E.pres(w.r) + E.diur(S.t), old = S.baro.find(b => b.t >= S.t - 3 - 1e-6), tp = tparts(S.t);
  $('iP').textContent = fx(p, 1) + ' hPa';
  $('iPt').textContent = old && S.t - old.t > 0.5 ? t('inst.tend', { h: Math.round(S.t - old.t), d: sg(p - old.p, 1) }) : t('inst.tendNone');
  $('iW').innerHTML = `<span>${f3(w.from)}</span><span>${pt(w.from)}</span>`;
  $('iWs').textContent = Math.round(w.spd) + ' kt · Bft ' + bft(w.spd); $('iWs').style.color = windColour(w.spd);
  const sEl = $('iShift'), a = ANA;
  if (a && !a.short) { sEl.textContent = `${t('shift.' + a.shift)} ${sg(a.dCh, 0)}° / ${fx(a.span, 0)} h`; sEl.className = 'shift ' + zoneClass(a.zone); }
  else { sEl.textContent = t('shift.wait'); sEl.className = 'shift'; }
  renderRose(w);
  const rl = renderHelm(w);
  $('iS').innerHTML = `<span>${f3(sh.c)}</span><span>${fx(sh.v, 1)} kt</span>`;
  $('iSs').textContent = t('inst.eff', { v: fx(sh.eff, 1) }) + (S.rule ? ' · ' + t('inst.rule') : '');
  $('iRel').textContent = `${Math.abs(Math.round(rl))}° ${relWords(rl)}`;
  $('clock').textContent = t('clock', { d: tp.d, hh: pad(tp.hh), mm: pad(tp.mm), t: fx(S.t, 1) });
  if (!$('p-ship').hidden) $('shipKv').innerHTML = `<dt>${t('ship.pos')}</dt><dd>${ll(sh.x, sh.y)}</dd><dt>${t('ship.eff')}</dt><dd>${fx(sh.eff, 1)} kt</dd><dt>${t('ship.rel')}</dt><dd>${Math.abs(Math.round(rl))}° ${relWords(rl)}</dd>`;
  if (document.activeElement !== $('hd')) { $('hd').value = Math.round(S.st.hd); $('hdO').textContent = f3(S.st.hd); }
  if (S.rule && document.activeElement !== $('crs')) { $('crs').value = Math.round(sh.c); $('crsO').textContent = f3(sh.c); }
  if (!$('p-ana').hidden) renderTruth();
  if (!$('p-storm').hidden && S.t !== lastStormT) { lastStormT = S.t; renderStorm(); }
}

/* ---------- handbook ---------- */
/* Two ships either side of the track while the storm passes: the wind before, abeam of and after the centre. */
function shiftFigure() {
  const g = S.hemi === 'N' ? 1 : -1, d = 78, cy = 128, cxs = { r: 258, l: 102 };
  const cyc = (y, o) => `<g transform="translate(180 ${y})" opacity="${o}" fill="none" stroke="#eaf1f8" stroke-width="2.4" stroke-linecap="round"><circle r="5"/><path d="M0-5C${6 * g}-6 ${11 * g}-11 ${12 * g}-17M0 5C${-6 * g} 6 ${-11 * g} 11 ${-12 * g} 17"/></g>`;
  let h = `<svg viewBox="0 0 360 250" role="img"><text x="12" y="22" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="16" letter-spacing=".8" fill="#eaf1f8">${t('fig.title.' + S.hemi).toUpperCase()}</text>
    <line x1="180" y1="236" x2="180" y2="44" stroke="#eaf1f8" stroke-width="1.5" stroke-dasharray="6 5" opacity=".7"/><path d="M174 46L180 34L186 46Z" fill="#eaf1f8"/>
    <text x="188" y="46" font-family="IBM Plex Mono,monospace" font-size="11" fill="#9db2c9">${t('fig.track')}</text>${cyc(cy + d, .35)}${cyc(cy, .6)}${cyc(cy - d, 1)}`;
  for (const side of ['r', 'l']) {
    const X = cxs[side], sx0 = side === 'r' ? d : -d, froms = [d, 0, -d].map(yc => n360(Math.atan2(-sx0, -yc) / DEG - g * 112.5));
    /* yc is how far the centre lies south of the ship; atan2(east, north) gives its bearing */
    const veer = dA(froms[2], froms[0]) > 0, dangerous = (side === 'r') === (g === 1), col = dangerous ? '#ff6a5c' : '#5fe0a0';
    froms.forEach((f, i) => {
      const b = (f + 180) * DEG, x2 = X + 40 * Math.sin(b), y2 = cy - 40 * Math.cos(b), ux = Math.sin(b), uy = -Math.cos(b);
      h += `<g opacity="${[0.35, 0.6, 1][i]}" stroke="#5fd8ff" stroke-width="2.4" stroke-linecap="round" fill="#5fd8ff"><line x1="${X}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/><polygon points="${(x2 + ux * 7).toFixed(1)},${(y2 + uy * 7).toFixed(1)} ${(x2 - uy * 4.5).toFixed(1)},${(y2 + ux * 4.5).toFixed(1)} ${(x2 + uy * 4.5).toFixed(1)},${(y2 - ux * 4.5).toFixed(1)}" stroke="none"/></g>`;
    });
    const a0 = froms[0] + 180, a1 = froms[2] + 180, R = 56, P = a => [X + R * Math.sin(a * DEG), cy - R * Math.cos(a * DEG)], [x0, y0] = P(a0), [x1, y1] = P(a1);
    const s = veer ? 1 : -1, tx = s * Math.cos(a1 * DEG), ty = s * Math.sin(a1 * DEG), nx = Math.sin(a1 * DEG), ny = -Math.cos(a1 * DEG), q = (u, v) => `${(x1 + tx * u + nx * v).toFixed(1)},${(y1 + ty * u + ny * v).toFixed(1)}`;
    h += `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)}A${R} ${R} 0 0 ${veer ? 1 : 0} ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${col}" stroke-width="3"/><polygon points="${q(8, 0)} ${q(-2, 6)} ${q(-2, -6)}" fill="${col}"/>
      <path d="M${X} ${cy - 9}C${X + 4} ${cy - 5} ${X + 4.5} ${cy} ${X + 4} ${cy + 8}L${X - 4} ${cy + 8}C${X - 4.5} ${cy} ${X - 4} ${cy - 5} ${X} ${cy - 9}Z" fill="#fff" stroke="#0a2a3d" stroke-width="1.2"/>
      <text x="${X}" y="${cy + 84}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="17" letter-spacing=".8" fill="${col}">${t(veer ? 'fig.veer' : 'fig.back').toUpperCase()}</text>
      <text x="${X}" y="${cy + 101}" text-anchor="middle" font-family="Barlow Semi Condensed,sans-serif" font-size="14" fill="#9db2c9">${t(dangerous ? 'fig.d' : 'fig.n')}</text>`;
  }
  return h + `</svg><p>${t('fig.cap')}</p>`;
}
function renderBook() {
  $('p-book').innerHTML = t('book');
  $('rules').dataset.h = S.hemi;
  $('bookFig').innerHTML = shiftFigure();
  /* on phones the tables stack; each cell then carries its column heading */
  document.querySelectorAll('.stack').forEach(tb => tb.querySelectorAll('tbody tr').forEach(r => [...r.cells].forEach((c, i) => { c.dataset.l = tb.rows[0].cells[i].textContent; })));
}

/* ---------- language ---------- */
function applyLang() {
  document.documentElement.lang = I.lang;
  document.title = t('title');
  document.querySelectorAll('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
  document.querySelectorAll('[data-i18n-aria]').forEach(e => e.setAttribute('aria-label', t(e.dataset.i18nAria)));
  $('scnList').innerHTML = E.SCN.map(s => `<button data-id="${s.id}"><b>${t('scn.' + s.id)}</b><span>${t('scn.' + s.id + '.d')}</span></button>`).join('');
  renderBook();
  if (S) { syncUI(); reanalyse(); renderDrill(); renderTruth(); renderLive(); drawCharts(); }
}

/* ---------- scenarios ---------- */
function afterLoad() {
  chart.refit(); setPlay(false); lastStormT = -1;
  syncUI(); reanalyse(); renderDrill(); renderTruth(); renderLive(); renderBook(); drawCharts();
}
function loadScn(id, hemi) {
  S = E.loadScenario(id, hemi || S.hemi, S);
  ui.drill = null; ui.lockShip = false; ui.applied = false;
  afterLoad();
}
function setPlay(v) { running = v; $('play').textContent = t(v ? 'pause' : 'play'); }
function setHidden(v) {
  if (!v && ui.drill && ui.drill.stage < 3) { endDrill(true); toast(t('toast.show')); return; }
  ui.hidden = v; syncChips(); $('hidChk').checked = v; renderTruth();
  toast(t(v ? 'toast.hide' : 'toast.show'));
}
function selectTab(id) {
  document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-selected', x.dataset.p === id));
  document.querySelectorAll('.pane').forEach(p => { p.hidden = p.id !== id; });
  if (id === 'p-log') { chartsDirty = true; drawCharts(); }
  if (id === 'p-ana') renderTruth();
  if (id === 'p-storm') renderStorm();
}
function applyCourse(c) { S.rule = null; S.sh.c = n360(c); if (S.sh.v < 1) S.sh.v = 14; ui.applied = true; syncUI(); renderSteps(); toast(t('toast.course', { c: f3(S.sh.c) })); }
function takeObs() { E.measure(false); }

/* ---------- events ---------- */
E.hooks.event = (type, data) => {
  if (type === 'wind') toast(t('toast.wind' + data), data >= 2);
  else if (type === 'eyewall') toast(t('toast.eye'), true);
  else if (type === 'obs') { if (!data.auto) toast(t('toast.obs', { p: fx(data.m.p, 1), d: f3(data.m.from), kt: Math.round(data.m.kt) })); reanalyse(); }
};

$('scnList').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  loadScn(b.dataset.id); selectTab('p-ana'); root.scrollTo(0, 0);
  toast(t('toast.loaded', { name: t('scn.' + b.dataset.id) }));
});
['N', 'S'].forEach(k => $('h' + k).addEventListener('click', () => {
  if (S.hemi === k) return;
  if (ui.drill) { S.hemi = k; startDrill(); } else loadScn(S.scen === 'drill' ? 'danger' : S.scen, k);
  store.save(); toast(t('toast.hemi' + k));
}));
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { I.set(b.dataset.lang); applyLang(); store.save(); }));
$('play').addEventListener('click', () => setPlay(!running));
$('rate').addEventListener('change', e => { rate = +e.target.value; });
$('stepB').addEventListener('click', () => { E.simulate(1); renderLive(); });
$('measure').addEventListener('click', takeObs);
$('meas2').addEventListener('click', takeObs);
$('auto').addEventListener('change', e => { S.auto = e.target.checked; S.lastAuto = S.t; });
$('autoInt').addEventListener('change', e => { S.autoInt = +e.target.value; });
$('clrB').addEventListener('click', () => { S.log = []; reanalyse(); drawCharts(); });
$('copyB').addEventListener('click', async () => {
  const rows = ['time,T_h,baro_hPa,wind_dir,wind_kt,bft,swell_dir,position'].concat(S.log.map(m => [clk(m.t), m.t.toFixed(2), m.p.toFixed(1), Math.round(m.from), Math.round(m.kt), bft(m.kt), m.sw == null ? '' : Math.round(m.sw), '"' + ll(m.x, m.y) + '"'].join(',')));
  try { await navigator.clipboard.writeText(rows.join('\n')); toast(t('toast.copied')); } catch (err) { toast(t('toast.copyFail'), true); }
});
const bind = (id, fn) => $(id).addEventListener('input', e => { fn(+e.target.value); outs(); });
bind('crs', v => { S.sh.c = v; S.rule = null; });
bind('spd', v => { S.sh.v = v; });
bind('pc', v => { S.st.pc = v; E.refresh(); });
bind('rmax', v => { S.st.rmax = v; });
bind('hd', v => { S.st.hd = v; });
bind('sv', v => { S.st.base = v; });
bind('recAt', v => { S.st.recAt = v; });
$('rec').addEventListener('change', e => { S.st.recurve = e.target.checked; });
$('diur').addEventListener('change', e => { S.diurnal = e.target.checked; reanalyse(); });
$('noise').addEventListener('change', e => { S.noise = e.target.checked; });
$('hidChk').addEventListener('change', e => setHidden(e.target.checked));
$('resetB').addEventListener('click', () => { if (S.scen === 'drill') startDrill(); else { loadScn(S.scen); toast(t('toast.restart')); } });
$('drillB').addEventListener('click', startDrill);
$('scoreReset').addEventListener('click', () => { ui.score = { ok: 0, n: 0 }; store.save(); syncUI(); renderDrill(); });
$('hove').addEventListener('click', () => { S.sh.v = 0; S.rule = null; syncUI(); renderSteps(); });
$('full').addEventListener('click', () => { S.sh.v = 15; syncUI(); });
$('ruleOff').addEventListener('click', () => { S.rule = null; syncUI(); renderSteps(); toast(t('toast.ruleOff')); });
$('putRow').addEventListener('click', e => { const b = e.target.closest('button'); if (b) applyCourse(E.wind(S.sh.x, S.sh.y).from - REL[S.hemi][b.dataset.put]); });
document.querySelectorAll('.adj button').forEach(b => b.addEventListener('click', () => { S.sh.c = n360(S.sh.c + +b.dataset.d); S.rule = null; syncUI(); }));
$('layers').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const k = b.dataset.k;
  if (k === 'wind') ui.lay.wind = (ui.lay.wind + 1) % 3;
  else if (k === 'hidden') { setHidden(!ui.hidden); return; }
  else if (k === 'cam') chart.cycleCam();
  else ui.lay[k] = !ui.lay[k];
  syncChips();
});
$('zin').addEventListener('click', () => chart.zoom(1.35));
$('zout').addEventListener('click', () => chart.zoom(1 / 1.35));
$('p-ana').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const act = b.dataset.act;
  if (act === 'apply') applyCourse(+b.dataset.c);
  else if (act === 'rule') {
    S.rule = S.rule ? null : b.dataset.z;
    if (S.rule && S.sh.v < 1) S.sh.v = 14;
    if (S.rule) ui.applied = true;
    syncUI(); renderSteps(); toast(t(S.rule ? 'toast.rule.' + S.rule : 'toast.ruleOff'));
  }
  else if (act === 'giveup') { endDrill(true); toast(t('toast.show')); }
  else if (act === 'next') startDrill();
  else if (b.dataset.q1) answerDrill(1, b.dataset.q1);
  else if (b.dataset.q2) answerDrill(2, b.dataset.q2);
});
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => selectTab(b.dataset.p)));
document.addEventListener('keydown', e => {
  const tag = e.target.tagName;
  if (e.ctrlKey || e.metaKey || e.altKey || tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
  if (e.code === 'Space' && tag !== 'BUTTON' && tag !== 'A') { e.preventDefault(); setPlay(!running); }
  else if (e.key === 'o' || e.key === 'O') takeObs();
  else if (e.key === 'ArrowRight') { E.simulate(1); renderLive(); }
});
new ResizeObserver(() => chart.resize()).observe($('mapbox'));
new ResizeObserver(() => { chartsDirty = true; drawCharts(); }).observe($('cP'));
new ResizeObserver(() => renderSpark()).observe($('spark'));

/* ---------- start ---------- */
let lastT = performance.now(), acc = 0;
function frame(now) {
  const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  if (running) { E.simulate(dt * rate); chartsDirty = true; }
  chart.draw();
  acc += dt;
  if (acc > 0.2) { acc = 0; renderLive(); if (chartsDirty) drawCharts(); }
  requestAnimationFrame(frame);
}
(function start() {
  const saved = store.load();
  I.set(saved.lang || ((navigator.language || 'en').toLowerCase().startsWith('tr') ? 'tr' : 'en'));
  if (saved.score && Number.isFinite(saved.score.ok) && Number.isFinite(saved.score.n)) ui.score = { ok: saved.score.ok, n: saved.score.n };
  S = E.loadScenario('danger', saved.hemi === 'S' ? 'S' : 'N', null);
  applyLang();
  chart.resize(); chart.refit();
  requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();

TRS.app = { get S() { return S; }, ui };
})(typeof self !== 'undefined' ? self : this);
