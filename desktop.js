// Turns the page's sections into draggable windows on wide screens.
// Without this script, or on a phone, the page is a normal scrolling document.
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const main = $('main');
const wins = $$('.win');
const wide = matchMedia('(min-width: 960px) and (min-height: 560px)');
const link = win => $(`.taskbar a[href="#${win.id}"]`);
const isDesk = () => root.classList.contains('desk');
let top = 1;

function activate(win) {
  wins.forEach(w => {
    w.classList.toggle('active', w === win);
    link(w).classList.toggle('active', w === win);
  });
  if (win) win.style.zIndex = ++top;
}

function open(win) {
  if (win.hidden) {
    win.hidden = false;
    win.classList.add('opening');
    keepInside(win);
  }
  link(win).setAttribute('aria-expanded', 'true');
  activate(win);
  win.focus({ preventScroll: true });
}

function close(win) {
  win.hidden = true;
  link(win).setAttribute('aria-expanded', 'false');
  const next = wins.filter(w => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
  activate(next);
  link(win).focus();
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
  wins.forEach(w => {
    w.hidden = !['about', 'projects'].includes(w.id);
    link(w).setAttribute('aria-expanded', !w.hidden);
  });
  activate($('#projects'));
}

function drawPlot() {
  const svg = $('#plot'), W = innerWidth, H = innerHeight - 48;
  let seed = 7;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const edge = x => H * (.72 - .3 * x / W + .07 * Math.sin(x / W * 7));
  const curve = d => Array.from({ length: 61 }, (_, i) => {
    const x = W * i / 60;
    return `${i ? 'L' : 'M'}${x.toFixed(1)} ${(edge(x) + d).toFixed(1)}`;
  }).join('');
  let marks = '';
  for (let i = 0; i < 150; i++) {
    const x = rand() * W, y = rand() * H, d = y - edge(x);
    if (Math.abs(d) < 46) continue;
    marks += d < 0 ? `M${x - 4} ${y}h8M${x} ${y - 4}v8` : `M${x - 4} ${y}a4 4 0 1 0 8 0a4 4 0 1 0-8 0`;
  }
  svg.innerHTML = `<path d="${marks}"/><path d="${curve(0)}" stroke-width="2"/>` +
    `<path d="${curve(-40)}${curve(40)}" stroke-dasharray="4 8"/>`;
}

function openFromHash() {
  const win = wins.find(w => '#' + w.id === location.hash);
  if (win && isDesk()) open(win);
}

function setMode() {
  root.classList.toggle('desk', wide.matches);
  if (wide.matches) {
    scrollTo(0, 0);
    drawPlot();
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
    });
  }
}

wins.forEach(win => {
  const bar = $('.bar', win);
  win.addEventListener('pointerdown', () => isDesk() && activate(win));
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
crt.onclick = () => {
  const on = !root.classList.contains('crt');
  setCrt(on);
  try { localStorage.setItem('crt', on ? 'on' : 'off'); } catch {}
};

const themes = ['pink', 'matrix', 'miku', 'neru', 'teto'];
function setTheme(name) {
  root.dataset.theme = name;
  const label = name[0].toUpperCase() + name.slice(1);
  $('#theme span').textContent = label;
  $('#theme').setAttribute('aria-label', `Colours: ${label}. Switch to the next palette`);
  $('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
  try { localStorage.setItem('theme', name); } catch {}
}
setTheme(root.dataset.theme);
$('#theme').onclick = () => setTheme(themes[(themes.indexOf(root.dataset.theme) + 1) % themes.length]);

$('#tidy').onclick = tidy;

const clock = $('#clock');
const tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
tick();
setInterval(tick, 10000);

root.classList.add('js');
wide.addEventListener('change', setMode);
addEventListener('hashchange', openFromHash);
addEventListener('resize', () => {
  if (!isDesk()) return;
  drawPlot();
  wins.filter(w => !w.hidden && !w.classList.contains('full')).forEach(keepInside);
});
setMode();
document.fonts?.load('1em "IBM Plex Mono"').then(() => isDesk() && !location.hash && top < 4 && tidy());
