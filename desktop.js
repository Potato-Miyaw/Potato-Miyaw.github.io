// Turns the page's sections into draggable windows on wide screens.
// Without this script, or on a phone, the page is a normal scrolling document.
import { t, getLang, setLang, onLang } from './lang.js';
import * as plot from './plot.js';
import { themeEffect, onKonami } from './effects.js';
import { startTerminal } from './terminal.js';
import { startGame } from './game.js';
import { startName } from './name.js';
import { startPet } from './pet.js?v=8';
import { startSeason, seasons } from './season.js';

const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const main = $('main');
const wins = $$('.win');
const wide = matchMedia('(min-width: 960px) and (min-height: 560px)');
const link = win => $(`.taskbar a[href="#${win.id}"]`);
const shortcut = win => $(`.shortcuts a[href="#${win.id}"]`);
const isDesk = () => root.classList.contains('desk');
let top = 1;
let tidied = false; // still laid out as tidy() left it

function activate(win) {
  wins.forEach(w => {
    w.classList.toggle('active', w === win);
    link(w).classList.toggle('active', w === win);
  });
  if (win) win.style.zIndex = ++top;
}

// Terminal and game sit in the taskbar only while they are open.
function setOpen(win, on) {
  link(win).setAttribute('aria-expanded', on);
  if (win.classList.contains('app')) link(win).hidden = !on;
}

function open(win) {
  tidied = false;
  if (win.hidden) {
    win.hidden = false;
    win.classList.add('opening');
    keepInside(win);
  }
  setOpen(win, true);
  activate(win);
  link(win).scrollIntoView({ block: 'nearest', inline: 'nearest' });
  (win.id === 'terminal' ? $('#term-input') : win).focus({ preventScroll: true });
}

function close(win) {
  tidied = false;
  win.hidden = true;
  setOpen(win, false);
  const next = wins.filter(w => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  activate(next);
  (link(win).hidden ? shortcut(win) : link(win)).focus();
}

function setFull(win, on) {
  win.classList.toggle('full', on);
  $('.max', win).setAttribute('aria-pressed', on);
  $('.max', win).textContent = on ? '-' : '+';
}

function move(win, x, y) {
  // Keep enough of the title bar on screen to grab it again.
  win.style.left = Math.min(Math.max(x, 120 - win.offsetWidth), main.clientWidth - 120) + 'px';
  win.style.top = Math.min(Math.max(y, 0), main.clientHeight - 38) + 'px';
}

// Shrink and shift a window so all of it is visible.
function keepInside(win) {
  const W = main.clientWidth, H = main.clientHeight;
  if (win.offsetWidth > W) win.style.width = W + 'px';
  if (win.offsetHeight > H) win.style.height = H + 'px';
  move(win, Math.max(0, Math.min(win.offsetLeft, W - win.offsetWidth)), Math.max(0, Math.min(win.offsetTop, H - win.offsetHeight)));
}

function tidy() {
  const W = main.clientWidth, H = main.clientHeight;
  const place = (id, x, y, w, h) => Object.assign($('#' + id).style, {
    left: x * W + 'px', top: y + 'px', width: w * W + 'px', height: h ? h + 'px' : ''
  });
  wins.forEach(w => { setFull(w, false); w.hidden = false; });
  place('about', .33, H * .05, .5);
  const y = Math.min($('#about').offsetTop + $('#about').offsetHeight + 18, H - 300);
  place('projects', .4, y, .57, Math.min(H - y - 20, 400));
  place('experience', .36, H * .16, .54);
  place('education', .42, H * .24, .5);
  place('publication', .38, H * .34, .46);
  place('terminal', .35, H * .12, .5, Math.min(H * .7, 420));
  place('game', .39, H * .07, .52, Math.min(H * .9, 620));
  wins.forEach(w => {
    w.hidden = !['about', 'projects'].includes(w.id);
    setOpen(w, !w.hidden);
  });
  activate($('#projects'));
  tidied = true;
}

function openFromHash() {
  const win = wins.find(w => '#' + w.id === location.hash);
  if (win && isDesk()) open(win);
}

function setMode() {
  root.classList.toggle('desk', wide.matches);
  plot.setRunning(isDesk());
  if (wide.matches) {
    scrollTo(0, 0);
    tidy();
    openFromHash();
  } else {
    wins.forEach(w => {
      setFull(w, false);
      w.hidden = false;
      w.removeAttribute('style');
      w.classList.remove('active');
      link(w).classList.remove('active');
      link(w).removeAttribute('aria-expanded');
      link(w).hidden = false;
    });
  }
}

wins.forEach(win => {
  const bar = $('.bar', win);
  win.addEventListener('pointerdown', () => { tidied = false; if (isDesk()) activate(win); });
  win.addEventListener('focusin', () => isDesk() && !win.classList.contains('active') && activate(win));
  win.addEventListener('animationend', () => win.classList.remove('opening'));
  $('.close', win).onclick = () => close(win);
  $('.max', win).onclick = () => setFull(win, !win.classList.contains('full'));
  bar.ondblclick = e => isDesk() && !e.target.closest('button') && setFull(win, !win.classList.contains('full'));

  let grab = null;
  bar.addEventListener('pointerdown', e => {
    if (!isDesk() || e.button || e.target.closest('button') || win.classList.contains('full')) return;
    grab = { x: e.clientX - win.offsetLeft, y: e.clientY - win.offsetTop };
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener('pointermove', e => grab && move(win, e.clientX - grab.x, e.clientY - grab.y));
  bar.addEventListener('lostpointercapture', () => { grab = null; });

  link(win).addEventListener('click', e => {
    if (!isDesk()) return;
    e.preventDefault();
    if (!win.hidden && win.classList.contains('active')) close(win);
    else open(win);
  });
});

// Outside desktop mode these are plain links that jump down the page.
$$('.shortcuts .app').forEach(a => a.addEventListener('click', e => {
  if (!isDesk()) return;
  e.preventDefault();
  open($(a.hash));
}));

const files = $$('.files button');
function show(id) {
  files.forEach(b => b.setAttribute('aria-pressed', b.dataset.show === id));
  $$('article').forEach(a => a.classList.toggle('on', a.id === id));
  $('.detail').scrollTop = 0;
}
files.forEach(b => { b.onclick = () => show(b.dataset.show); });
show(files[0].dataset.show);

const crt = $('#crt');
function setCrt(on) {
  root.classList.toggle('crt', on);
  crt.setAttribute('aria-pressed', on);
}
let saved = null;
try { saved = localStorage.getItem('crt'); } catch {}
setCrt(saved !== 'off');
function toggleCrt() {
  const on = !root.classList.contains('crt');
  setCrt(on);
  try { localStorage.setItem('crt', on ? 'on' : 'off'); } catch {}
  return on;
}
crt.onclick = toggleCrt;

const themes = ['pink', 'matrix', 'miku', 'neru', 'teto', 'godzilla'];
function nameTheme() {
  const name = root.dataset.theme;
  const label = name[0].toUpperCase() + name.slice(1);
  $('#theme span').textContent = label;
  $('#theme').setAttribute('aria-label', t('Colours: {name}. Switch to the next palette', { name: label }));
}
function setTheme(name) {
  plot.stopEffect();
  root.dataset.theme = name;
  nameTheme();
  $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  try { localStorage.setItem('theme', name); } catch {}
}
setTheme(root.dataset.theme || 'pink');
$('#theme').onclick = () => setTheme(themes[(themes.indexOf(root.dataset.theme) + 1) % themes.length]);

$('#tidy').onclick = tidy;

// My name is a button that sets off the current theme's effect.
const playTheme = () => themeEffect({
  start() { root.classList.add('fx'); plot.setRunning(true); },
  end() { root.classList.remove('fx'); plot.setRunning(isDesk() && !power.open); }
});
const nameButton = document.createElement('button');
nameButton.type = 'button';
nameButton.append(...$('h1').childNodes);
nameButton.onclick = playTheme;
$('h1').append(nameButton);
startName(nameButton);
onKonami(playTheme);

// Dropping points on the background.
const marks = $$('[data-mark]');
marks.forEach(b => { b.onclick = () => marks.forEach(m => m.setAttribute('aria-pressed', m === b)); });
let fit = null;
function showFit() {
  $('#fit').textContent = fit ? t('The line fits {right} of {total} points.', { right: fit[0], total: fit[1] }) : '';
}
function addPoints(list) {
  fit = plot.addPoints(list);
  showFit();
  $('#clear').hidden = false;
}
plot.onBackgroundClick((x, y) => isDesk() && addPoints([{ x, y, below: $('[data-mark="circle"]').getAttribute('aria-pressed') === 'true' }]));
$('#example').onclick = () => { plot.clearPoints(); addPoints(plot.examplePoints()); };
$('#clear').onclick = () => {
  plot.clearPoints();
  fit = null;
  showFit();
  $('#clear').hidden = true;
  $('#example').focus();
};

// Shut down: the picture folds into a line, then a dot. Any click or key wakes it.
const power = $('#power');
function shutDown() {
  if (power.open) return;
  power.classList.remove('waking');
  power.showModal();
  plot.setRunning(false);
}
function wake() {
  if (power.classList.contains('waking')) return;
  power.classList.add('waking');
  setTimeout(() => { power.close(); plot.setRunning(isDesk()); }, 350);
}
$('#off').onclick = shutDown;
power.addEventListener('click', wake);
power.addEventListener('keydown', wake);
power.addEventListener('cancel', e => { e.preventDefault(); wake(); });

// The start-up screen runs and hides itself in CSS; this only lets people skip it.
if (root.classList.contains('boot')) {
  const skip = () => root.classList.remove('boot');
  addEventListener('keydown', skip, { once: true });
  addEventListener('pointerdown', skip, { once: true });
  setTimeout(skip, 1600);
}

const goTo = win => {
  if (isDesk()) open(win);
  else win.scrollIntoView();
};
const openProject = id => {
  show(id);
  if (isDesk()) goTo($('#projects'));
  else $('#' + id).scrollIntoView();
};
const season = startSeason({ main, windows: wins, isDesk });
const cat = startPet({ main, windows: wins, isDesk, season, feedLabel: () => t('Feed the cat'), holdLabel: () => t('Hold the right mouse button to carry the cat') });
startTerminal({
  windows: wins.map(w => w.id),
  openWindow: id => goTo($('#' + id)),
  closeWindow: id => isDesk() && close($('#' + id)),
  showProject: openProject,
  themes, getTheme: () => root.dataset.theme, setTheme, toggleCrt, cat, season, seasons, isDesk,
  playEffect: playTheme, shutDown
});
startGame({ openThesis: () => openProject('p-resumes') });

const clock = $('#clock');
const tick = () => { clock.textContent = new Date().toLocaleTimeString(getLang() === 'fr' ? 'fr' : [], { hour: '2-digit', minute: '2-digit' }); };
tick();
setInterval(tick, 10000);

// The button names the language it switches to, in that language.
const langButton = $('#lang');
function nameLang() {
  const other = getLang() === 'fr' ? 'en' : 'fr';
  langButton.textContent = other.toUpperCase();
  langButton.lang = other;
  langButton.title = other === 'fr' ? 'Passer en français' : 'Switch to English';
  langButton.setAttribute('aria-label', `${other.toUpperCase()}: ${langButton.title}`);
}
nameLang();
langButton.onclick = () => setLang(getLang() === 'fr' ? 'en' : 'fr');
onLang(() => {
  nameLang();
  nameTheme();
  cat.label();
  showFit();
  tick();
  if (!isDesk()) return;
  // French runs longer, so lay the windows out again unless someone has moved them.
  if (tidied) tidy();
  else wins.filter(w => !w.hidden && !w.classList.contains('full')).forEach(keepInside);
});

root.classList.add('js');
wide.addEventListener('change', setMode);
addEventListener('hashchange', openFromHash);
addEventListener('resize', () => {
  if (!isDesk()) return;
  plot.setRunning(!power.open);
  wins.filter(w => !w.hidden && !w.classList.contains('full')).forEach(keepInside);
});
setMode();
document.fonts?.load('1em "IBM Plex Mono"').then(() => isDesk() && !location.hash && top < 4 && tidy());
