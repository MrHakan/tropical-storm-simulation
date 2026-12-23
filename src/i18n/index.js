import en from './en.js';
import tr from './tr.js';

export const dictionaries = { en, tr };
const current = { name: 'en' };

export const language = () => current.name;
export function setLanguage(name) { current.name = dictionaries[name] ? name : 'en'; }

/** The string for a key in the current language, with {names} filled in. */
export function t(key, values) {
  const s = dictionaries[current.name][key];
  if (s === undefined) throw new Error('No text for ' + key);
  return values ? s.replace(/\{(\w+)\}/g, (_, name) => values[name]) : s;
}
/** Turkish writes 5,3 where English writes 5.3. */
export const decimal = s => current.name === 'tr' ? String(s).replace('.', ',') : String(s);
