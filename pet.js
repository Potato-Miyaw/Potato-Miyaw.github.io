// A small cat that walks along the taskbar and jumps onto windows.
// x is the middle of the cat and y is its feet, in pixels inside <main>.
const W = 15, SIZE = 3, TALL = 36;

// '#' fur, '*' collar, 'o' eye
const frames = {
  walk1: [
    '..........#...#',
    '.#........##.##',
    '#.........#####',
    '#.........#o#o#',
    '#.........#####',
    '.#.########***.',
    '..###########..',
    '..###########..',
    '..###########..',
    '..##.#...##.#..',
    '..#..#...#..#..',
    '..#..#...#..#..'],
  walk2: [
    '..........#...#',
    '#.........##.##',
    '#.........#####',
    '#.........#o#o#',
    '.#........#####',
    '.##########***.',
    '..###########..',
    '..###########..',
    '..###########..',
    '..#.##...#.##..',
    '.#...#..#...#..',
    '.#....#.#....#.'],
  sit: [
    '.....#...#.....',
    '.....##.##.....',
    '.....#####.....',
    '.....#o#o#.....',
    '.....#####.....',
    '......***......',
    '.....#####.....',
    '....######.....',
    '....#######....',
    '....#######..#.',
    '....##.#.##..#.',
    '....#########..'],
  sleep: [
    '', '', '', '', '', '',
    '.......#....#..',
    '..####.##..##..',
    '.#############.',
    '#######oo##oo#.',
    '##############.',
    '.############..']
};
const fill = { '#': 'fur', '*': 'collar', o: 'eye' };

function draw(rows) {
  const path = { fur: '', collar: '', eye: '' };
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (fill[c]) path[fill[c]] += `M${x} ${y}h1v1h-1z`; }));
  return Object.entries(path).map(([name, d]) => `<path class="${name}" d="${d}"/>`).join('');
}

const random = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

export function startPet({ main, windows, isDesk }) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const pet = document.createElement('div');
  pet.id = 'pet';
  pet.setAttribute('aria-hidden', 'true');
  pet.innerHTML = `<svg viewBox="0 0 ${W} 12" width="${W * SIZE}" height="${TALL}" shape-rendering="crispEdges"></svg><i></i>`;
  const [svg, bubble] = pet.children;
  const art = Object.fromEntries(Object.entries(frames).map(([k, rows]) => [k, draw(rows)]));

  let here = true;
  try { here = localStorage.getItem('cat') !== 'away'; } catch {}

  let x = 0, y = 0, facing = -1, shown = '';
  let win = null;       // the window it is on, or null for the taskbar
  let along = 0;        // distance from that window's left edge
  let doing = 'sit', left = 2, target = 0, leap = null, steps = 0, last = 0, placed = false;

  const visible = w => !w.hidden && !w.classList.contains('full');
  const z = w => +w.style.zIndex || 0;

  // The taskbar strip to the right of the points panel.
  function ground() {
    const panel = document.querySelector('#points').getBoundingClientRect();
    return [panel.right + 34, main.clientWidth - 30];
  }

  function edges(w) {
    return [Math.max(w.offsetLeft + 26, 26), Math.min(w.offsetLeft + w.offsetWidth - 26, main.clientWidth - 26)];
  }

  // Can the cat stand at px on this window without a nearer window in the way?
  function clear(w, px) {
    const top = w.offsetTop;
    const [a, b] = edges(w);
    if (!visible(w) || top < TALL || px < a - 1 || px > b + 1) return false;
    return !windows.some(o => o !== w && visible(o) && z(o) > z(w) &&
      px + 20 > o.offsetLeft && px - 20 < o.offsetLeft + o.offsetWidth &&
      top > o.offsetTop && top - TALL < o.offsetTop + o.offsetHeight);
  }

  function rest(name, seconds) {
    doing = name;
    left = seconds;
  }

  function walkTo(px) {
    target = px;
    doing = 'walk';
  }

  function jump(toWin, toX) {
    const toY = toWin ? toWin.offsetTop : main.clientHeight;
    const far = Math.hypot(toX - x, toY - y);
    leap = { x, y, toWin, off: toWin ? toX - toWin.offsetLeft : toX, t: 0, time: clamp(far / 650, .35, .9) };
    if (Math.abs(toX - x) > 4) facing = Math.sign(toX - x);
    win = null;
    doing = 'jump';
  }

  function fall() {
    const [a, b] = ground();
    jump(null, clamp(x, a, b));
  }

  // Somewhere on a window the cat could land, near to where it is now.
  function perch() {
    const spots = windows.filter(visible).flatMap(w => {
      const [a, b] = edges(w);
      const px = clamp(x + random(-160, 160), a, b);
      return clear(w, px) ? [[w, px]] : [];
    });
    return spots[Math.floor(Math.random() * spots.length)];
  }

  function choose() {
    const dice = Math.random();
    const spot = !win && dice < .35 && perch();
    if (spot) return jump(...spot);
    if (win && dice < .15) return fall();
    if (dice < .7) {
      const [a, b] = win ? edges(win) : ground();
      return walkTo(clamp(x + random(90, 420) * (Math.random() < .5 ? -1 : 1), a, b));
    }
    if (dice < .88) return rest('sit', random(3, 7));
    rest('sleep', random(8, 14));
  }

  function say(text) {
    bubble.textContent = text;
    bubble.className = '';
    void bubble.offsetWidth;
    bubble.className = 'up';
  }

  function paint() {
    const frame = doing === 'walk' ? (steps % 20 < 10 ? 'walk1' : 'walk2') : doing === 'jump' ? 'walk2' : doing;
    if (frame !== shown) svg.innerHTML = art[shown = frame];
    svg.style.transform = facing < 0 ? 'scaleX(-1)' : '';
    pet.classList.toggle('asleep', doing === 'sleep');
    pet.style.transform = `translate(${Math.round(x - W * SIZE / 2)}px, ${Math.round(y - TALL)}px)`;
  }

  function update(dt) {
    if (doing === 'jump') {
      leap.t = Math.min(1, leap.t + dt / leap.time);
      const { t, toWin } = leap;
      const toX = toWin ? toWin.offsetLeft + leap.off : leap.off;
      const toY = toWin ? toWin.offsetTop : main.clientHeight;
      x = leap.x + (toX - leap.x) * t;
      y = leap.y + (toY - leap.y) * t - Math.sin(t * Math.PI) * 46;
      if (t < 1) return;
      win = toWin;
      along = leap.off;
      if (win && !clear(win, x)) return fall();
      return rest('sit', random(1, 3));
    }

    if (win) {
      // Ride along if the window is dragged; drop if it goes away or gets covered.
      const [a, b] = edges(win);
      x = clamp(win.offsetLeft + along, a, b);
      y = win.offsetTop;
      if (!clear(win, x)) return fall();
    } else {
      const [a, b] = ground();
      x = clamp(x, a, b);
      y = main.clientHeight;
    }

    if (doing === 'walk') {
      const [a, b] = win ? edges(win) : ground();
      target = clamp(target, a, b);
      const step = Math.min(52 * dt, Math.abs(target - x));
      if (Math.abs(target - x) > 1) facing = Math.sign(target - x);
      x += step * Math.sign(target - x);
      steps += step;
      if (win) along = x - win.offsetLeft;
      if (Math.abs(target - x) < 1) choose();
    } else if ((left -= dt) < 0) choose();
  }

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, .1);
    last = now;
    const show = here && isDesk() && !windows.some(w => !w.hidden && w.classList.contains('full'));
    if (pet.hidden === show) pet.hidden = !show;
    if (!show) return;
    if (!placed) {
      placed = true;
      x = ground()[1] - 60;
    }
    if (still.matches) {
      doing = 'sit';
      win = null;
      x = ground()[1] - 60;
      y = main.clientHeight;
    } else update(dt);
    paint();
  }

  pet.onclick = () => {
    if (doing === 'jump') return;
    say(doing === 'sleep' ? '?' : '♥');
    if (!still.matches) jump(win, x);
  };

  main.append(pet);
  requestAnimationFrame(loop);

  // Send the cat away or call it back. Returns whether it is here now.
  return function toggle() {
    here = !here;
    try { localStorage.setItem('cat', here ? 'here' : 'away'); } catch {}
    return here;
  };
}
