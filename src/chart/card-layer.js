/* The horn card, drawn to the scale of the chart so its rings are true ranges. Every arrow is a named
   wind in the place where that wind blows, so the card needs only sliding, never turning. */

import { compassPoint, norm } from '../model/angles.js';
import { RIM, RINGS } from '../model/card.js';
import { ballotAngle } from '../model/method.js';
import { FONT, arrow, circle, cyclone, line, polar, text } from './pen.js';

/** Bearing from the card's centre of the place on a ring where the wind blows from this direction. */
const placeOfWind = (hemi, from, fall) => norm(from + (hemi === 'N' ? 1 : -1) * ballotAngle(fall) + 180);

export function drawCard(c, card, hemi, ship) {
  const { g, k, ink } = c, X = c.X(card.x), Y = c.Y(card.y), R = RIM * k;
  g.save();
  /* horn: clear in the middle, honey-coloured towards the rim, with the grain of the plate */
  const horn = g.createRadialGradient(X, Y, R * 0.1, X, Y, R);
  horn.addColorStop(0, `rgb(${ink.horn} / .09)`); horn.addColorStop(0.75, `rgb(${ink.horn} / .17)`); horn.addColorStop(1, `rgb(${ink.horn} / .38)`);
  circle(g, X, Y, R + 7); g.fillStyle = horn; g.fill();
  g.save(); circle(g, X, Y, R + 7); g.clip();
  g.strokeStyle = `rgb(${ink.horn} / .1)`; g.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    /* fine, uneven growth lines, all curving the same way */
    const y = Y + R * (-1.05 + i * 0.047 + 0.012 * Math.sin(i * 5.1)), sag = R * (0.16 + 0.03 * Math.sin(i * 0.9));
    g.lineWidth = Math.max(0.6, R * 0.009 * (0.3 + Math.abs(Math.sin(i * 2.7))));
    g.beginPath(); g.moveTo(X - R * 1.05, y + sag); g.quadraticCurveTo(X - R * 0.1, y - sag * 1.3, X + R * 1.05, y + sag * 0.5); g.stroke();
  }
  g.restore();
  g.strokeStyle = ink.hornEdge; g.lineWidth = card.held ? 2.6 : 1.6; circle(g, X, Y, R + 7); g.stroke();
  g.strokeStyle = ink.ink; g.lineWidth = 0.9; g.globalAlpha = 0.75;
  RINGS.forEach(r => { circle(g, X, Y, r.range * k); g.stroke(); });
  for (let b = 0; b < 360; b += 11.25) { line(g, [polar(X, Y, b, R), polar(X, Y, b, R + (b % 45 ? 3 : 7))]); g.stroke(); }
  g.restore();

  const step = R > 230 ? 22.5 : 45;
  RINGS.forEach((ring, i) => {
    const r = ring.range * k;
    if (r < 26) return;
    for (let from = 0; from < 360; from += i > 1 && r < 90 ? 90 : i > 0 ? Math.max(45, step) : step) {
      const [x, y] = polar(X, Y, placeOfWind(hemi, from, ring.fall), r);
      if (x < -30 || y < -30 || x > c.W + 30 || y > c.H + 30) continue;
      arrow(g, ...polar(x, y, from + 180, 11), from, 22, { color: ink.ink, width: 1.4, head: 5, alpha: 0.8 });
      if (!i) text(g, compassPoint(from), ...polar(X, Y, placeOfWind(hemi, from, ring.fall), r - 22), { font: FONT.strong, color: ink.ink, align: 'center', alpha: 0.85 });
    }
    /* ring names sit at the top of the ring, or at the foot when the ship is in the way */
    const top = Math.hypot(X - c.X(ship.x), Y - r - c.Y(ship.y)) > (c.small ? 90 : 118) ? Y - r : Y + r;
    if (r > 40) text(g, `${ring.fall} hPa · ${Math.round(ring.range / 5) * 5} nm`, X, top, { font: FONT.small, color: ink.ink, halo: ink.paper, align: 'center' });
  });
  fleur(g, X, Y - R - 7, ink.ink);
  cyclone(g, X, Y, 4.5, hemi, { color: ink.ink, width: 2 });
}

/** "The fleur de lis must always be kept on the meridian when using it." */
function fleur(g, x, y, color) {
  g.save(); g.translate(x, y); g.fillStyle = color;
  g.beginPath(); g.moveTo(0, -17); g.bezierCurveTo(5, -11, 3, -7, 1.6, -4); g.lineTo(-1.6, -4); g.bezierCurveTo(-3, -7, -5, -11, 0, -17); g.fill();
  for (const s of [1, -1]) { g.beginPath(); g.moveTo(1.6 * s, -4); g.bezierCurveTo(4 * s, -10, 11 * s, -12, 10 * s, -5.5); g.bezierCurveTo(9 * s, -8, 6 * s, -6, 4.5 * s, -2.5); g.closePath(); g.fill(); }
  g.fillRect(-5, -3.6, 10, 1.8); g.fillRect(-1.1, -3, 2.2, 4);
  g.restore();
}

/** At the ship: the wind the card shows there, and how far it is from the wind she has. */
export function drawCardAtShip(c, check, obs) {
  const { g, ink } = c, X = c.X(obs.x), Y = c.Y(obs.y), r = c.small ? 50 : 66, from = check.card.from;
  if (!check.windOk) {
    g.save(); g.globalAlpha = 0.16; g.fillStyle = ink.magenta;
    const a = (from - 90) * Math.PI / 180, b = (obs.from - 90) * Math.PI / 180;
    g.beginPath(); g.moveTo(X, Y); g.arc(X, Y, r, a, b, check.turn < 0); g.closePath(); g.fill(); g.restore();
    arrow(g, X, Y, from, r - 6, { tip: 18, color: ink.hornEdge, width: 4, head: 9 });
  } else {
    arrow(g, X, Y, from, r - 6, { tip: 18, color: ink.hornEdge, width: 6, head: 11, alpha: 0.75 });
  }
  if (check.seated) { g.save(); g.strokeStyle = ink.hornEdge; g.lineWidth = 3; circle(g, X, Y, r + 5); g.stroke(); g.restore(); }
}
