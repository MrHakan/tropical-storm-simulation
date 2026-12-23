/* The textbook working, step by step, from the deck log: what the hint shows during a watch and what the
   open chart shows all the time. Also the log itself. */

import { beaufort, compassPoint } from '../model/angles.js';
import { adviseFor, ballotAngle, centreBearing, fallOf, phaseOf, readLog } from '../model/method.js';
import { decimal, t } from '../i18n/index.js';
import { bearing, clock, num, signed } from './format.js';

const row = (term, value) => `<dt>${term}</dt><dd>${value}</dd>`;
export const zoneClass = z => ({ danger: 'bad', nav: 'good', ahead: 'path', behind: 'path' })[z] || '';

export function workedSteps(world, { actions = '' } = {}) {
  const { hemi, log } = world, read = readLog(log, hemi), step = (title, body, waiting) => `<li${waiting ? ' class="waiting"' : ''}><h3>${title}</h3>${body}</li>`;
  if (!read) return `<ol class="steps">${step(t('s1.title'), `<p>${t('s1.none')}</p>`, true)}</ol>`;
  const { last } = read, span = num(read.span, 1), fall = fallOf(last);
  let h = step(t('s1.title'), `<p>${t(read.enough ? 's1.ok' : 's1.short', { n: read.obs.length, h: span })}</p>${read.enough && read.moved > 6 ? `<p class="bad">${t('s1.moved', { d: num(read.moved) })}</p>` : ''}`);

  if (!read.enough) h += step(t('s2.title'), `<p>${t('s2.wait')}</p>`, true);
  else {
    const why = read.shift === 'steady' ? t('s2.' + read.zone) : t(`s2.${read.shift}.${hemi}`);
    h += step(t('s2.title'), `<p>${t('s2.' + read.shift, { a: bearing(last.from - read.turn), b: bearing(last.from), d: Math.abs(Math.round(read.turn)), h: span })}</p>
      <p class="verdict ${zoneClass(read.zone)}">${t('zone.' + read.zone)}</p><p>${why}</p>
      <dl>${row(t('s2.shift', { h: span }), signed(read.turn) + '°')}${row(t('s2.pch', { h: span }), signed(read.change, 1) + ' hPa')}</dl>`);
  }

  const phase = read.enough ? phaseOf(read.rate) : null;
  h += step(t('s3.title'), `<dl>${row(t('s3.bb'), bearing(centreBearing(hemi, last.from, fall)))}${row(t('s3.ang'), t('s3.pts.' + hemi, { p: num(ballotAngle(fall) / 11.25, 1) }))}
      ${last.swell == null ? '' : row(t('s3.swell'), `${bearing(last.swell)} ${compassPoint(last.swell)}`)}${row(t('s3.below'), signed(-fall, 1) + ' hPa')}
      ${read.enough ? row(t('s3.rate'), signed(read.rate, 1) + ' hPa/' + t('unit.h')) : ''}${phase ? row(t('s3.phase.' + phase.name), phase.range + ' nm') : ''}</dl>
      <p class="note">${t(fall >= 5 ? 's3.dev5' : fall >= 3 ? 's3.dev3' : 's3.dev0')} ${t('s3.swellNote')} ${t('s3.corr')}</p>`);

  const advice = read.enough ? adviseFor(read.zone, last, hemi) : null;
  if (!advice) h += step(t('s4.title'), `<p>${t('s4.wait')}</p>`, true);
  else h += step(t('s4.title'), `<p class="${advice.act ? 'bad' : 'note'}">${t(advice.act ? 's4.act' : 's4.notyet')}</p><p>${t(`s4.${advice.zone}.${hemi}`)}</p>
      <p class="steer"><span>${t('s4.course')}</span> <b>${bearing(advice.course)}</b></p>${typeof actions === 'function' ? actions(advice) : actions}<p class="note">${t('s4.note')}</p>`);
  return `<ol class="steps">${h}</ol>`;
}

/** The deck log, newest entry last. notes are remarks { t, html } written between observations; fixes add
    the centre plotted at that time. */
export function logTable(world, { notes = [], fixes = [], limit = 60 } = {}) {
  const obs = world.log.slice(-limit), lines = [];
  obs.forEach((m, i) => {
    const before = obs[i - 1], fix = fixes.find(f => Math.abs(f.t - m.t) < 0.02), newLeg = before && before.leg !== m.leg;
    lines.push({ t: m.t, k: 1, html: `<tr${newLeg ? ' class="leg"' : ''}><td>${clock(world, m.t)}</td><td>${decimal(m.p.toFixed(1))}</td><td>${signed(-fallOf(m), 1)}</td><td>${bearing(m.from)} <i>${compassPoint(m.from)}</i></td><td>${beaufort(m.kt)}</td><td>${m.swell == null ? '–' : `<i>${compassPoint(m.swell)}</i>`}</td><td>${fix ? `${bearing(fix.bearing)} ${num(fix.range)}` : ''}</td></tr>` });
  });
  notes.filter(n => !obs.length || n.t >= obs[0].t - 0.01).forEach(n => lines.push({ t: n.t, k: 2, html: `<tr class="remark"><td>${clock(world, n.t)}</td><td colspan="6">${n.html}</td></tr>` }));
  lines.sort((a, b) => a.t - b.t || a.k - b.k);
  return `<table class="log"><thead><tr><th>${t('th.time')}</th><th>${t('th.baro')}</th><th>${t('th.fall')}</th><th>${t('th.wind')}</th><th>${t('th.bft')}</th><th>${t('th.swell')}</th><th>${t('th.centre')}</th></tr></thead><tbody>${lines.map(l => l.html).join('')}</tbody></table>`;
}
