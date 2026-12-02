/* The storm chart: a canvas plot of the wind field, isobars, zones, tracks, own ship and observations. */
(function (root) {
'use strict';
const TRS = root.TRS, E = TRS.engine, I = TRS.i18n;
const { DEG, clamp, n360 } = E;

const INK = '#eaf1f8', SEA = '#0b1a2b', OWN = '#5fd8ff', MAGENTA = '#ff8ad8';
const F_LABEL = '700 14px "Barlow Condensed", sans-serif', F_DATA = '500 11.5px "IBM Plex Mono", monospace';
/* wind-strength ramp: [kt, r, g, b, alpha]. A cool lift below gale force, then warm hues from 34 kt,
   so the gale, storm and hurricane-force areas stand out and cyan stays free for the ship's own marks. */
const STOPS = [[0, 96, 132, 170, 0], [14, 96, 132, 170, 0], [22, 96, 132, 170, .34], [28, 112, 136, 156, .40], [34, 226, 160, 44, .58], [48, 236, 112, 40, .66], [64, 214, 50, 44, .72], [90, 150, 24, 68, .78], [140, 96, 14, 60, .82]];
const LUT = [];
for (let k = 0; k <= 140; k++) {
  let i = 0;
  while (i < STOPS.length - 2 && k > STOPS[i + 1][0]) i++;
  const a = STOPS[i], b = STOPS[i + 1], f = clamp((k - a[0]) / (b[0] - a[0]), 0, 1);
  LUT.push([1, 2, 3, 4].map(j => j < 4 ? Math.round(a[j] + (b[j] - a[j]) * f) : Math.round(255 * (a[4] + (b[4] - a[4]) * f))));
}
const lut = k => LUT[clamp(Math.round(k), 0, 140)];

function create(opts) {
  const cv = opts.canvas, g = cv.getContext('2d'), ui = opts.ui;
  const cam = { x: 0, y: 0, s: 1, mode: 'fit' };
  const RM = root.matchMedia ? root.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  let W = 0, H = 0, DPR = 1, snap = true, drag = null, pinch = null;
  const heat = document.createElement('canvas'), hg = heat.getContext('2d');
  const mask = document.createElement('canvas'), mg = mask.getContext('2d');

  const sx = x => (x - cam.x) * cam.s + W / 2, sy = y => H / 2 - (y - cam.y) * cam.s;
  const wx = px => (px - W / 2) / cam.s + cam.x, wy = py => (H / 2 - py) / cam.s + cam.y;
  const pol = (X, Y, b, r) => [X + r * Math.sin(b * DEG), Y - r * Math.cos(b * DEG)];
  const pad = n => String(n).padStart(2, '0');
  const dms = (v, p, n) => { const a = Math.abs(v), d = Math.floor(a + 1e-9), m = Math.round((a - d) * 60); return d + '°' + (m ? pad(m) + "'" : '') + (v >= 0 ? p : n); };

  function resize() {
    const r = cv.getBoundingClientRect();
    DPR = Math.min(2, root.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    snap = true;
  }
  /* text with a dark halo; leaves the canvas state as it found it */
  function label(t, x, y, al, c) {
    if (al === 'center') { const hw = g.measureText(t).width / 2 + 4; x = clamp(x, hw, W - hw); y = clamp(y, 56, H - 50); }
    g.save();
    g.setLineDash([]); g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.lineWidth = 4; g.strokeStyle = 'rgba(11,26,43,.92)'; g.strokeText(t, x, y);
    g.fillStyle = c || INK; g.fillText(t, x, y);
    g.restore();
  }
  function camUpdate() {
    const S = E.S, sh = S.sh, st = S.st;
    let tx, ty, ts = cam.s;
    if (cam.mode === 'fit' && !ui.hidden) {
      const m = 110, ax = Math.abs(sh.x - st.x) + 2 * m, ay = Math.abs(sh.y - st.y) + 2 * m;
      ts = clamp(Math.min(W / ax, H / ay), W / 1800, W / 260);
      tx = (sh.x + st.x) / 2; ty = (sh.y + st.y) / 2;
    } else if (cam.mode === 'ship' || cam.mode === 'fit') { tx = sh.x; ty = sh.y; }
    else return;
    const k = snap || RM ? 1 : 0.12;
    cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; cam.s += (ts - cam.s) * k;
    snap = false;
  }

  function drawHeat() {
    const c = 4, gw = Math.ceil(W / c) + 1, gh = Math.ceil(H / c) + 1;
    if (heat.width !== gw || heat.height !== gh) { heat.width = gw; heat.height = gh; }
    const img = hg.createImageData(gw, gh), d = img.data;
    for (let j = 0; j < gh; j++) {
      const y = wy(j * c);
      for (let i = 0; i < gw; i++) { const q = lut(E.wind(wx(i * c), y).spd), o = (j * gw + i) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = q[3]; }
    }
    hg.putImageData(img, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(heat, 0, 0, gw * c, gh * c);
  }
  function drawGrid() {
    const b = E.BASE[E.S.hemi], cl = Math.cos(b.lat * DEG), span = W / cam.s / 60, step = [0.5, 1, 2, 5, 10].find(s => span / s <= 7) || 10;
    g.font = F_DATA;
    const line = (x1, y1, x2, y2) => { g.lineWidth = 1; g.strokeStyle = 'rgba(157,178,201,.14)'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    const la0 = b.lat + wy(H) / 60, la1 = b.lat + wy(0) / 60;
    for (let la = Math.ceil(la0 / step) * step; la <= la1; la += step) {
      const y = Math.round(sy((la - b.lat) * 60)) + .5;
      line(0, y, W, y);
      if (y > 115 && y < H - 44) label(dms(la, 'N', 'S'), W - 6, y - 8, 'right', '#9db2c9');
    }
    const lo0 = b.lon + wx(0) / (60 * cl), lo1 = b.lon + wx(W) / (60 * cl);
    for (let lo = Math.ceil(lo0 / step) * step; lo <= lo1; lo += step) {
      const x = Math.round(sx((lo - b.lon) * 60 * cl)) + .5;
      line(x, 0, x, H);
      if (x > 220 && x < W - 160) label(dms(lo, 'E', 'W'), x + 4, H - 12, 'left', '#9db2c9');
    }
  }
  function drawZones() {
    const S = E.S, st = S.st, X = sx(st.x), Y = sy(st.y), N = S.hemi === 'N', h = st.hd;
    const r34 = Math.max(...E.radii(34)), R = clamp(r34 ? r34 * 1.15 : st.rmax * 5, 120, 700) * cam.s;
    const sec = (b1, b2) => { g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, R, (b1 - 90) * DEG, (b2 - 90) * DEG, false); g.closePath(); };
    const d1 = N ? h : h + 180, q1 = N ? h : h - 90;
    sec(d1, d1 + 180); g.fillStyle = 'rgba(255,106,92,.10)'; g.fill();
    sec(d1 + 180, d1 + 360); g.fillStyle = 'rgba(95,224,160,.07)'; g.fill();
    /* hatch the dangerous quadrant */
    g.save(); sec(q1, q1 + 90); g.clip();
    g.strokeStyle = 'rgba(255,106,92,.45)'; g.lineWidth = 1.2;
    const Rh = Math.min(R, 2 * Math.max(W, H));
    for (let k = -2 * Rh; k < 2 * Rh; k += 9) { g.beginPath(); g.moveTo(X + k - Rh, Y - Rh); g.lineTo(X + k + Rh, Y + Rh); g.stroke(); }
    g.restore();
    sec(q1, q1 + 90); g.strokeStyle = 'rgba(255,106,92,.85)'; g.lineWidth = 1.5; g.stroke();
    g.beginPath(); g.arc(X, Y, R, 0, 7); g.strokeStyle = 'rgba(234,241,248,.22)'; g.lineWidth = 1; g.stroke();
    g.setLineDash([6, 6]);
    [[h, h + 180, '.5'], [h + 90, h + 270, '.22']].forEach(([a, b, al]) => {
      const p = pol(X, Y, a, R), q = pol(X, Y, b, R);
      g.strokeStyle = `rgba(234,241,248,${al})`; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke();
    });
    g.setLineDash([]);
    g.font = F_LABEL;
    const lab = (key, b, f, c) => { const p = pol(X, Y, b, R * f); label(I.t(key).toUpperCase(), p[0], p[1], 'center', c); };
    if (R > 70) lab('map.dq', q1 + 45, .8, '#ffb1a8');
    if (R > 130) { lab('map.ds', N ? h + 132 : h - 132, .72, '#ff8a7e'); lab('map.ns', N ? h - 118 : h + 118, .7, '#8fecbf'); }
  }
  function drawIso() {
    const S = E.S, st = S.st, X = sx(st.x), Y = sy(st.y);
    let lastR = 1e9;
    g.font = F_DATA;
    for (let p = 1008; p > st.pc + 0.5; p -= 4) {
      const R = E.rOfP(p) * cam.s;
      if (R < 5) continue;
      const bold = p % 20 === 0;
      g.beginPath(); g.arc(X, Y, R, 0, 7);
      g.strokeStyle = bold ? 'rgba(234,241,248,.6)' : 'rgba(234,241,248,.3)'; g.lineWidth = bold ? 1.6 : 1; g.stroke();
      if (lastR - R > 20) { const lp = pol(X, Y, st.hd + (S.hemi === 'N' ? 200 : 160), R); label(String(p), lp[0], lp[1], 'center', '#dbe6f2'); lastR = R; }
    }
  }
  const windInk = k => `rgba(234,241,248,${(0.32 + 0.6 * Math.min(k, 64) / 64).toFixed(2)})`;
  function arrow(px, py, w) {
    const k = w.spd, L = 8 + Math.min(k, 80) / 80 * 20, b = (w.from + 180) * DEG, dx = Math.sin(b), dy = -Math.cos(b);
    const x2 = px + dx * L / 2, y2 = py + dy * L / 2, ah = 5;
    g.strokeStyle = windInk(k); g.lineWidth = k >= 48 ? 2.2 : 1.5;
    g.beginPath(); g.moveTo(px - dx * L / 2, py - dy * L / 2); g.lineTo(x2, y2);
    g.moveTo(x2 - dx * ah - dy * ah * .6, y2 - dy * ah + dx * ah * .6); g.lineTo(x2, y2); g.lineTo(x2 - dx * ah + dy * ah * .6, y2 - dy * ah - dx * ah * .6);
    g.stroke();
  }
  /* standard wind barb: staff points to where the wind comes from; pennant 50 kt, long feather 10, short 5 */
  function barb(px, py, w) {
    const k = Math.round(w.spd / 5) * 5;
    g.strokeStyle = g.fillStyle = windInk(w.spd); g.lineWidth = 1.4;
    if (k < 5) { g.beginPath(); g.arc(px, py, 3, 0, 7); g.stroke(); return; }
    const b = w.from * DEG, dx = Math.sin(b), dy = -Math.cos(b), s = E.S.hemi === 'N' ? 1 : -1, qx = -dy * s, qy = dx * s;
    const ex = px + dx * 24, ey = py + dy * 24, at = d => [ex - dx * d, ey - dy * d];
    g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke();
    let n = k, pos = 0;
    while (n >= 50) { const a = at(pos), c = at(pos + 6); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + qx * 10, a[1] + qy * 10); g.lineTo(c[0], c[1]); g.closePath(); g.fill(); pos += 8; n -= 50; }
    while (n >= 10) { const a = at(pos); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + qx * 10 + dx * 3, a[1] + qy * 10 + dy * 3); g.stroke(); pos += 4; n -= 10; }
    if (n >= 5) { if (!pos) pos = 4; const a = at(pos); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[0] + qx * 5 + dx * 1.5, a[1] + qy * 5 + dy * 1.5); g.stroke(); }
  }
  function drawWind() {
    const sp = clamp(Math.min(W, H) / 9, 40, 64);
    g.lineCap = 'round';
    for (let py = sp * .7; py < H; py += sp) for (let px = sp * .6; px < W; px += sp) {
      const w = E.wind(wx(px), wy(py));
      if (ui.lay.wind === 2) barb(px, py, w); else arrow(px, py, w);
    }
    g.lineCap = 'butt';
  }
  function drawTrack(fc) {
    const st = E.S.st;
    g.lineWidth = 2; g.strokeStyle = 'rgba(234,241,248,.8)';
    g.beginPath();
    st.trail.forEach((p, i) => { const x = sx(p[0]), y = sy(p[1]); if (i) g.lineTo(x, y); else g.moveTo(x, y); });
    g.lineTo(sx(st.x), sy(st.y)); g.stroke();
    g.setLineDash([7, 6]); g.beginPath(); g.moveTo(sx(st.x), sy(st.y)); fc.forEach(p => g.lineTo(sx(p.x), sy(p.y))); g.stroke(); g.setLineDash([]);
    g.font = F_DATA;
    [12, 24, 48, 72].forEach(hh => { const p = fc[hh - 1], x = sx(p.x), y = sy(p.y); g.beginPath(); g.arc(x, y, 4, 0, 7); g.fillStyle = INK; g.fill(); label('+' + hh + ' h', x + 8, y); });
  }
  /* union of the hourly danger circles: tinted fill plus a haloed outline cut from a mask */
  function drawDanger(fc) {
    const P = E.dangerPts(fc);
    if (!P) return;
    const path = (c, shrink) => {
      c.beginPath();
      const add = p => { const X = sx(p.x), Y = sy(p.y), r = Math.max(0, p.r * cam.s - shrink); c.moveTo(X + r, Y); c.arc(X, Y, r, 0, 2 * Math.PI); };
      for (let i = 0; i < P.length; i += (i < 24 ? 2 : 3)) add(P[i]);
      add(P[P.length - 1]);
    };
    path(g, 0); g.fillStyle = 'rgba(255,138,216,.07)'; g.fill();
    const w = Math.round(W * DPR), h = Math.round(H * DPR);
    if (mask.width !== w || mask.height !== h) { mask.width = w; mask.height = h; }
    mg.setTransform(DPR, 0, 0, DPR, 0, 0); mg.clearRect(0, 0, W, H);
    mg.fillStyle = SEA; path(mg, 0); mg.fill();
    mg.globalCompositeOperation = 'destination-out'; path(mg, 5.5); mg.fill();
    mg.globalCompositeOperation = 'source-atop'; mg.fillStyle = MAGENTA; path(mg, 1.5); mg.fill(); mg.fillStyle = SEA; path(mg, 4); mg.fill();
    mg.globalCompositeOperation = 'source-over';
    g.drawImage(mask, 0, 0, W, H);
    g.font = F_LABEL;
    const q = P[48], e = pol(sx(q.x), sy(q.y), E.S.st.hd + (E.S.hemi === 'N' ? -90 : 90), q.r * cam.s * .62);
    label(I.t('map.da').toUpperCase(), e[0], e[1], 'center', '#ffb3e6');
  }
  /* the chart symbol for a tropical cyclone, its arms trailing the rotation */
  function drawStorm() {
    const S = E.S, st = S.st, X = sx(st.x), Y = sy(st.y), s = S.hemi === 'N' ? 1 : -1, R = st.rmax * cam.s;
    if (R > 6) { g.setLineDash([3, 4]); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; g.beginPath(); g.arc(X, Y, R, 0, 7); g.stroke(); g.setLineDash([]); }
    g.lineWidth = 3; g.strokeStyle = '#fff'; g.lineCap = 'round';
    g.beginPath(); g.arc(X, Y, 6, 0, 7); g.stroke();
    for (let k = 0; k < 2; k++) {
      g.beginPath();
      for (let i = 0; i <= 12; i++) { const t = i / 12, a = k * Math.PI + s * t * 1.9, r = 6 + t * 12, x = X + r * Math.cos(a), y = Y + r * Math.sin(a); if (i) g.lineTo(x, y); else g.moveTo(x, y); }
      g.stroke();
    }
    g.lineCap = 'butt';
  }
  /* own observations, and the Buys Ballot bearing of the centre from the last three */
  function drawObs() {
    const L = E.S.log, n = L.length, Rr = Math.max(W, H) * 1.6;
    for (let i = Math.max(0, n - 3); i < n; i++) {
      const m = L[i], b = E.centreEst(m).c, x = sx(m.x), y = sy(m.y), last = i === n - 1;
      if (last) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, Rr, (b - 11.25 - 90) * DEG, (b + 11.25 - 90) * DEG); g.closePath(); g.fillStyle = 'rgba(95,216,255,.09)'; g.fill(); }
      const e = pol(x, y, b, Rr);
      g.setLineDash([3, 5]); g.strokeStyle = `rgba(95,216,255,${last ? .9 : .3})`; g.lineWidth = last ? 1.6 : 1;
      g.beginPath(); g.moveTo(x, y); g.lineTo(e[0], e[1]); g.stroke(); g.setLineDash([]);
    }
    g.fillStyle = OWN;
    L.forEach(m => { g.beginPath(); g.arc(sx(m.x), sy(m.y), 3, 0, 7); g.fill(); });
  }
  function drawShip() {
    const sh = E.S.sh;
    let pen = false;
    g.strokeStyle = 'rgba(234,241,248,.6)'; g.lineWidth = 1.5; g.setLineDash([1, 4]); g.beginPath();
    sh.trail.forEach(p => { if (!p) { pen = false; return; } const x = sx(p[0]), y = sy(p[1]); if (pen) g.lineTo(x, y); else g.moveTo(x, y); pen = true; });
    if (pen) g.lineTo(sx(sh.x), sy(sh.y));
    g.stroke(); g.setLineDash([]);
    const X = sx(sh.x), Y = sy(sh.y);
    if (sh.eff > 0.1) { const e = pol(X, Y, sh.c, Math.max(20, sh.eff * 3 * cam.s)); g.strokeStyle = OWN; g.lineWidth = 2; g.beginPath(); g.moveTo(X, Y); g.lineTo(e[0], e[1]); g.stroke(); }
    g.save(); g.translate(X, Y); g.rotate(sh.c * DEG);
    g.beginPath(); g.moveTo(0, -14); g.quadraticCurveTo(6.5, -6, 6.5, 2); g.lineTo(5.5, 11); g.lineTo(-5.5, 11); g.lineTo(-6.5, 2); g.quadraticCurveTo(-6.5, -6, 0, -14); g.closePath();
    g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#0a2a3d'; g.stroke();
    g.beginPath(); g.arc(0, 1, 2.2, 0, 7); g.fillStyle = '#0a2a3d'; g.fill();
    g.restore();
  }
  function drawScale() {
    const v = [10, 20, 50, 100, 200, 500, 1000].find(n => n * cam.s >= 60) || 1000, x2 = W - 14, x1 = x2 - v * cam.s, y = H - 14;
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x1, y - 5); g.lineTo(x1, y); g.lineTo(x2, y); g.lineTo(x2, y - 5); g.stroke();
    g.font = F_DATA; label(v + ' nm', (x1 + x2) / 2, y - 12, 'center');
  }
  function draw() {
    if (!W || !E.S) return;
    if (!drag || drag.k === 'pan') camUpdate();
    g.fillStyle = SEA; g.fillRect(0, 0, W, H);
    const show = !ui.hidden, lay = ui.lay;
    if (show && lay.heat) drawHeat();
    drawGrid();
    const fc = show && (lay.track || lay.danger) ? E.forecast() : null;
    if (show && lay.danger) drawDanger(fc);
    if (show && lay.zones) drawZones();
    if (show && lay.iso) drawIso();
    if (show && lay.wind) drawWind();
    if (show && lay.track) drawTrack(fc);
    if (show) drawStorm();
    drawObs(); drawShip(); drawScale();
  }

  /* ---------- pointer input: drag ship or storm, pan, pinch and wheel zoom ---------- */
  function setMode(m) { if (cam.mode !== m) { cam.mode = m; opts.onCam && opts.onCam(); } }
  function zoomAt(px, py, f) {
    if (cam.mode === 'fit') setMode('free');
    const x = wx(px), y = wy(py);
    cam.s = clamp(cam.s * f, W / 3000, W / 30);
    if (cam.mode === 'free') { cam.x = x - (px - W / 2) / cam.s; cam.y = y + (py - H / 2) / cam.s; }
  }
  cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  const ptrs = new Map();
  cv.addEventListener('pointerdown', e => {
    cv.setPointerCapture(e.pointerId);
    ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: cam.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 };
      drag = null;
      if (cam.mode === 'fit') setMode('free');
      return;
    }
    const px = e.offsetX, py = e.offsetY, S = E.S;
    if (Math.hypot(px - sx(S.sh.x), py - sy(S.sh.y)) < 26 && !ui.lockShip) drag = { k: 'ship' };
    else if (!ui.hidden && Math.hypot(px - sx(S.st.x), py - sy(S.st.y)) < 28) drag = { k: 'storm' };
    else drag = { k: 'pan', px, py, cx: cam.x, cy: cam.y, moved: false };
  });
  cv.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (pinch && ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, wxm = wx(pinch.mx), wym = wy(pinch.my);
      cam.s = clamp(pinch.s * d / pinch.d, W / 3000, W / 30);
      cam.x = wxm - (pinch.mx - W / 2) / cam.s; cam.y = wym + (pinch.my - H / 2) / cam.s;
      return;
    }
    if (!drag) return;
    const px = e.offsetX, py = e.offsetY, S = E.S;
    if (drag.k === 'ship') { S.sh.x = wx(px); S.sh.y = wy(py); drag.moved = true; }
    else if (drag.k === 'storm') { S.st.x = wx(px); S.st.y = wy(py); S.st.trail = []; drag.moved = true; }
    else {
      if (Math.hypot(px - drag.px, py - drag.py) > 4 && cam.mode !== 'free') setMode('free');
      if (cam.mode === 'free') { cam.x = drag.cx - (px - drag.px) / cam.s; cam.y = drag.cy + (py - drag.py) / cam.s; }
    }
  });
  function endPtr(e) {
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (drag && drag.moved && drag.k !== 'pan') { if (drag.k === 'ship') E.S.sh.trail.push(null); opts.onMoved && opts.onMoved(drag.k); }
    if (!ptrs.size) drag = null;
  }
  cv.addEventListener('pointerup', endPtr);
  cv.addEventListener('pointercancel', endPtr);

  return {
    cam, draw, resize, zoomAt,
    zoom(f) { zoomAt(W / 2, H / 2, f); },
    refit() { cam.mode = 'fit'; snap = true; },
    cycleCam() { cam.mode = { fit: 'ship', ship: 'free', free: 'fit' }[cam.mode]; }
  };
}

TRS.chart = { create };
})(typeof self !== 'undefined' ? self : this);
