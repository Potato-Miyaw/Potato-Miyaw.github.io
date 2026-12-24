// One hidden effect per theme. Click my name, enter the Konami code, or type
// "effect" in the terminal.
import { t } from './lang.js';
import { playEffect, ripple } from './plot.js';

const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');
let busy = false;

function flashClass(name, ms, done) {
  root.classList.add(name);
  setTimeout(() => { root.classList.remove(name); done(); }, ms);
}

function message(done) {
  const texts = [
    'are you still reading this site? ok i guess it is kind of nice',
    'stop clicking the name and go look at the projects',
    "it's not like i think you should hire them or anything"
  ];
  const note = document.createElement('div');
  note.className = 'note';
  note.setAttribute('role', 'status');
  const from = document.createElement('strong');
  from.textContent = t('New message from Neru');
  const body = document.createElement('p');
  body.textContent = t(texts[Math.floor(Math.random() * texts.length)]);
  const ok = document.createElement('button');
  ok.type = 'button';
  ok.className = 'key';
  ok.textContent = t('Close');
  const end = () => { if (note.isConnected) { note.remove(); done(); } };
  ok.onclick = end;
  note.append(from, body, ok);
  document.body.append(note);
  setTimeout(end, 9000);
}

function beam(done) {
  const ray = document.createElement('div');
  ray.className = 'beam';
  ray.setAttribute('aria-hidden', 'true');
  document.body.append(ray);
  // The beam goes off after a short charge; the wave is hit from left to right.
  for (let i = 0; i < 5; i++) setTimeout(() => ripple(innerWidth * (i + .5) / 5, 34), 750 + i * 110);
  setTimeout(() => flashClass('shake', 1100, () => {}), 700);
  setTimeout(() => { ray.remove(); done(); }, 2400);
}

// `start` and `end` let the desktop show the background on phones meanwhile.
export function themeEffect({ start, end }) {
  if (busy) return;
  busy = true;
  const done = () => { busy = false; end(); };
  const theme = root.dataset.theme || 'pink';
  start();
  if (theme === 'matrix') playEffect('matrix', 8, done);
  else if (theme === 'miku') playEffect('miku', 9, done);
  else if (theme === 'teto') playEffect('teto', 9, done);
  else if (theme === 'neru') message(done);
  else if (still.matches) done();
  else if (theme === 'godzilla') beam(done);
  else flashClass('glitch', 900, done);
}

export function onKonami(run) {
  const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let at = 0;
  addEventListener('keydown', e => {
    at = e.key === code[at] ? at + 1 : e.key === code[0] ? 1 : 0;
    if (at === code.length) { at = 0; run(); }
  });
}
