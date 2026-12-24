// English is written in the page and the scripts; French is looked up in fr.js.
// Anything without a translation stays in English.
import { fr } from './fr.js';

const root = document.documentElement;
const listeners = [];

export const getLang = () => root.lang;

// {name} in a phrase is filled from `values`.
export function t(phrase, values = {}) {
  const said = root.lang === 'fr' ? fr[phrase] ?? phrase : phrase;
  return said.replace(/\{(\w+)\}/g, (_, key) => values[key]);
}

// The English original of every text node and attribute that has a translation.
const texts = new Map();
const attributes = [];

function collect() {
  const add = (el, name) => {
    const value = el.getAttribute(name);
    const window = value?.match(/^(Maximise|Close) (.+)$/);
    if (window) attributes.push([el, name, () => `${t(window[1])} ${t(window[2])}`]);
    else if (value in fr) attributes.push([el, name, () => t(value)]);
  };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const phrase = walker.currentNode.data.replace(/\s+/g, ' ').trim();
    if (Object.hasOwn(fr, phrase)) texts.set(walker.currentNode, [walker.currentNode.data, phrase]);
  }
  document.querySelectorAll('[aria-label]').forEach(el => add(el, 'aria-label'));
  document.querySelectorAll('[title]').forEach(el => add(el, 'title'));
  add(document.querySelector('meta[name="description"]'), 'content');
}

function apply() {
  for (const [node, [original, phrase]] of texts) {
    const [before] = original.match(/^\s*/), [after] = original.match(/\s*$/);
    node.data = before + t(phrase) + after;
  }
  for (const [el, name, value] of attributes) el.setAttribute(name, value());
}

export const onLang = run => listeners.push(run);

export function setLang(lang) {
  root.lang = lang;
  try { localStorage.setItem('lang', lang); } catch {}
  // A ?lang= link would otherwise win over this choice on the next reload.
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  apply();
  listeners.forEach(run => run());
}

collect();
apply();
