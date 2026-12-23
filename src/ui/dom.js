/* Small helpers for panels written as HTML strings. */

export const $ = id => document.getElementById(id);

/** Replace an element's content without losing the keyboard focus: the control with the same data-act and
    value gets it back. */
export function render(el, html) {
  const a = document.activeElement, held = a && el.contains(a) && a.dataset.act ? `[data-act="${a.dataset.act}"]${a.dataset.v ? `[data-v="${a.dataset.v}"]` : ''}` : null;
  el.innerHTML = html;
  if (held) { const back = el.querySelector(held); if (back && !back.disabled) back.focus({ preventScroll: true }); }
}
/** Listen once on a container for clicks on anything with data-act. */
export function onAct(el, handler) {
  el.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && el.contains(b) && !b.disabled && b.tagName !== 'INPUT' && b.tagName !== 'SELECT') handler(b.dataset.act, b.dataset.v, b); });
}
export const button = (act, label, { v, kind = '', off = false } = {}) => `<button type="button" class="btn ${kind}" data-act="${act}"${v === undefined ? '' : ` data-v="${v}"`}${off ? ' disabled' : ''}>${label}</button>`;
