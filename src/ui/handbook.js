/* The handbook: one long page with its contents beside it. */

import en from '../i18n/handbook.en.js';
import tr from '../i18n/handbook.tr.js';
import { language, t } from '../i18n/index.js';
import { $ } from './dom.js';
import { drawFigures } from './figures.js';

export const handbooks = { en, tr };

export function createHandbook(shell) {
  const page = $('book');
  let shown = '';

  function draw() {
    const key = language() + shell.prefs.hemi;
    if (shown === key || !shell.is('book')) return;
    shown = key;
    const { lede, sections } = handbooks[language()], from = page.scrollTop;
    page.innerHTML = `<nav class="contents" aria-label="${t('nav.contents')}">${sections.map(s => `<a href="#${s.id}">${s.title}</a>`).join('')}</nav>
      <div class="pages"><h1>${t('mode.book')}</h1><p class="lede">${lede}</p>${sections.map(s => `<section id="${s.id}"><h2>${s.title}</h2>${s.html}</section>`).join('')}</div>`;
    /* the single-file edition does not offer itself */
    if (!document.querySelector('link[rel="manifest"]')) page.querySelectorAll('.onefile').forEach(e => e.remove());
    page.querySelectorAll('.rules').forEach(e => { e.dataset.hemi = shell.prefs.hemi; });
    /* on a phone the table rows stack, so each cell carries its heading */
    page.querySelectorAll('.stack').forEach(table => table.querySelectorAll('tbody tr').forEach(r => [...r.cells].forEach((c, i) => { c.dataset.head = table.rows[0].cells[i].textContent; })));
    drawFigures(page, shell.prefs.hemi);
    page.scrollTop = from;
  }
  page.addEventListener('click', e => {
    const a = e.target.closest('.contents a');
    if (!a) return;
    e.preventDefault();
    page.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: shell.calm() ? 'auto' : 'smooth' });
  });

  return { enter: draw, leave() {}, language() { shown = ''; draw(); }, key: () => false };
}
