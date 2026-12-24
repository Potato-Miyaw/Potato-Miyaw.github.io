// A small cat that walks along the taskbar and jumps onto windows. It chases
// the cursor, eats from the bowl on the right and dresses for the theme. Hold
// the right mouse button to carry it.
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
    '.############..'],
  held: [
    '.....#...#.....',
    '.....##.##.....',
    '.....#####.....',
    '.....#o#o#.....',
    '.....#####.....',
    '......***......',
    '....#######....',
    '....#.###.#....',
    '....#.###.#....',
    '......####.....',
    '.....##.###....',
    '.....#...#.#...'],
  eat1: [
    '', '', '',
    '.#........#...#',
    '#.........##.##',
    '#.........#####',
    '#.########*o#o#',
    '.#########*####',
    '..########*####',
    '..##.#...##.#..',
    '..#..#...#..#..',
    '..#..#...#..#..'],
  eat2: [
    '', '', '', '',
    '.#........#...#',
    '#.........##.##',
    '#.########*####',
    '.#########*o#o#',
    '..########*####',
    '..##.#...######',
    '..#..#...#..#..',
    '..#..#...#..#..']
};
// 'h' hair, 'd' darker hair, 't' ribbon, 'r' red, 'w' white
const fill = { '#': 'fur', '*': 'collar', o: 'eye', h: 'hair', d: 'shade', t: 'ribbon', r: 'red', w: 'white' };

// Where the top left of the head is in each frame. Costumes hang from there.
const heads = { walk1: [10, 0], walk2: [10, 0], sit: [5, 0], held: [5, 0], sleep: [7.5, 6], eat1: [10, 3], eat2: [10, 4] };
const costumes = {
  pink: [[3, -1, ['h.h', 'hhh', 'h.h']]],
  matrix: [[0, 3, ['ddddd', 'dd.dd']]],
  miku: [[0, 2, ['hh.hh']], [-2, 1, ['.t', 'hh', 'hh', 'hh', 'hh', 'h.']], [5, 1, ['t.', 'hh', 'hh', 'hh', 'hh', '.h']]],
  neru: [[0, 2, ['hhhh.']], [-3, 0, ['.hh', 'hht', 'hh.', 'hh.', 'hh.', '.h.']]],
  teto: [[0, 2, ['hh.hh']], [-2, 1, ['hh', 'dd', 'hh', 'dd', '.h']], [5, 1, ['hh', 'dd', 'hh', 'dd', 'h.']]]
};
const hat = [[0, -2, ['..rrw', '.rrr.', '.rrr.', 'wwwww']]];
const spines = {     // Godzilla's run down its back, so they depend on the pose
  walk1: [3, 3, ['..h.h..', 'h.hhh.h']], walk2: [3, 3, ['..h.h..', 'h.hhh.h']],
  sit: [2, 5, ['..h', '.hh', '..h', 'hh.', '.h.']],
  held: [3, 5, ['.h', 'h.', '.h', 'h.', '.h']],
  sleep: [1, 5, ['..h.h.', '.hhhhh']],
  eat1: [3, 4, ['..h.h..', 'h.hhh.h']], eat2: [3, 4, ['..h.h..', 'h.hhh.h']]
};

function draw(layers) {
  return layers.map(([left, top, rows]) => {
    const path = {};
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (fill[c]) path[fill[c]] = (path[fill[c]] ?? '') + `M${left + x} ${top + y}h1v1h-1z`; }));
    return Object.entries(path).map(([name, d]) => `<path class="${name}" d="${d}"/>`).join('');
  }).join('');
}

function dress(frame, theme, winter) {
  const [hx, hy] = heads[frame];
  const worn = [...(costumes[theme] ?? []), ...(winter ? hat : [])].map(([x, y, rows]) => [hx + x, hy + y, rows]);
  if (theme === 'godzilla') worn.unshift(spines[frame]);
  return draw([[0, 0, frames[frame]], ...worn]);
}

const bowlArt = food => draw([[0, 0, [food ? '..tttttt..' : '', food ? '.tttttttt.' : '', 'hhhhhhhhhh', '.hhhhhhhh.', '.hhhhhhhh.']]]);
// What it says when stroked. Godzilla's cat answers another way.
const words = { pink: '♥', matrix: '01', miku: '♪', neru: '...', teto: 'baguette' };

const random = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.min(Math.max(v, a), b);

export function startPet({ main, windows, isDesk, season, feedLabel, holdLabel }) {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const pet = document.createElement('div');
  pet.id = 'pet';
  pet.setAttribute('aria-hidden', 'true');
  pet.innerHTML = `<svg viewBox="0 0 ${W} 12" width="${W * SIZE}" height="${TALL}" shape-rendering="crispEdges"></svg><i></i><b></b>`;
  const [svg, bubble, breath] = pet.children;
  const bowl = document.createElement('button');
  bowl.type = 'button';
  bowl.id = 'bowl';
  bowl.innerHTML = '<svg viewBox="0 0 10 5" width="30" height="15" shape-rendering="crispEdges" aria-hidden="true"></svg>';
  const art = {};

  let here = true;
  try { here = localStorage.getItem('cat') !== 'away'; } catch {}

  let x = 0, y = 0, facing = -1, shown = '';
  let win = null;       // the window it is on, or null for the taskbar
  let along = 0;        // distance from that window's left edge
  let doing = 'sit', left = 2, target = 0, leap = null, steps = 0, last = 0, placed = false;
  let food = false;     // is there something in the bowl
  let hunt = 0;         // seconds left of chasing the cursor
  let bored = 4;        // seconds until it feels like chasing again
  let swing = 0;        // how far it tilts while being carried, in degrees
  let carried = 0;      // when it was last put down, to hold back the right-click menu
  const mouse = { x: 0, y: 0, on: false, moved: 0 };

  const visible = w => !w.hidden && !w.classList.contains('full');
  const z = w => +w.style.zIndex || 0;

  // The taskbar strip to the right of the points panel.
  function ground() {
    const panel = document.querySelector('#points').getBoundingClientRect();
    return [panel.right + 34, main.clientWidth - 76];
  }

  function edges(w) {
    return [Math.max(w.offsetLeft + 26, 26), Math.min(w.offsetLeft + w.offsetWidth - 26, main.clientWidth - 26)];
  }

  // Can the cat stand at px on this window without a nearer window in the way?
  function clear(w, px) {
    const top = w.offsetTop;
    const [a, b] = edges(w);
    if (!visible(w) || top < 24 || px < a - 1 || px > b + 1) return false;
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

  function jump(toWin, toX, high = 46) {
    const toY = toWin ? toWin.offsetTop : main.clientHeight;
    const far = Math.hypot(toX - x, toY - y);
    leap = { x, y, toWin, off: toWin ? toX - toWin.offsetLeft : toX, high, t: 0, time: clamp(far / 650, .35, .9) };
    if (Math.abs(toX - x) > 4) facing = Math.sign(toX - x);
    win = null;
    doing = 'jump';
  }

  function fall() {
    const [a, b] = ground();
    jump(null, clamp(x, a, b));
  }

  // Put down: land on the first window below, or on the taskbar.
  function letGo() {
    if (doing !== 'held') return;
    carried = performance.now();
    swing = hunt = 0;
    bored = 8;
    const below = windows.filter(w => w.offsetTop > y - 14 && clear(w, x)).sort((a, b) => a.offsetTop - b.offsetTop)[0];
    jump(below ?? null, below ? x : clamp(x, ...ground()), 0);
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

  // Run after the cursor along whichever surface is nearest to it, and pounce.
  function chase() {
    const [a, b] = win ? edges(win) : ground();
    const gap = top => Math.abs(top - 20 - mouse.y);
    const better = [null, ...windows].filter(w => w !== win && (w ? clear(w, mouse.x) : mouse.x > ground()[0]))
      .map(w => [w, gap(w ? w.offsetTop : main.clientHeight)]).sort((p, q) => p[1] - q[1])[0];
    if (better && better[1] + 90 < gap(y)) return jump(better[0], better[0] ? mouse.x : clamp(mouse.x, ...ground()));
    if (Math.abs(mouse.x - x) < 26 || mouse.x < a && x < a + 2 || mouse.x > b && x > b - 2) {
      const up = y - mouse.y;
      if (Math.abs(mouse.x - x) < 60 && up > 40 && up < 170) return jump(win, clamp(mouse.x, a, b), clamp(up - 20, 30, 110));
      return rest('sit', .4);
    }
    walkTo(clamp(mouse.x, a, b));
  }

  function choose() {
    if (food) {
      const [, b] = ground();
      if (win) return jump(null, clamp(x + 120, ground()[0], b));
      if (Math.abs(x - b) > 2) return walkTo(b);
      facing = 1;
      return rest('eat', 3.2);
    }
    if (hunt > 0) return chase();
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
    const frame = doing === 'walk' ? (steps % 20 < 10 ? 'walk1' : 'walk2') : doing === 'jump' ? 'walk2'
      : doing === 'eat' ? (left % .5 < .25 ? 'eat1' : 'eat2') : doing;
    const theme = root.dataset.theme, winter = season.get() === 'snow', look = `${frame} ${theme} ${winter}`;
    if (look !== shown) svg.innerHTML = art[shown = look] ??= dress(frame, theme, winter);
    pet.classList.toggle('left', facing < 0);
    svg.style.transform = `rotate(${doing === 'held' ? swing.toFixed(1) : 0}deg) scaleX(${facing < 0 ? -1 : 1})`;
    pet.classList.toggle('held', doing === 'held');
    pet.classList.toggle('asleep', doing === 'sleep');
    pet.style.transform = `translate(${Math.round(x - W * SIZE / 2)}px, ${Math.round(y - TALL)}px)`;
  }

  function update(dt) {
    if (doing === 'held') {
      const toX = clamp(mouse.x, 20, main.clientWidth - 20);
      swing += (clamp((toX - x) * 2.5, -38, 38) - swing) * (1 - Math.exp(-9 * dt));
      x = toX;
      y = clamp(mouse.y + TALL - 8, TALL, main.clientHeight);
      return;
    }
    if (doing === 'jump') {
      // The window was closed or maximised in mid-air.
      if (leap.toWin && !visible(leap.toWin)) return fall();
      leap.t = Math.min(1, leap.t + dt / leap.time);
      const { t, toWin } = leap;
      const toX = toWin ? toWin.offsetLeft + leap.off : leap.off;
      const toY = toWin ? toWin.offsetTop : main.clientHeight;
      x = leap.x + (toX - leap.x) * t;
      y = leap.y + (toY - leap.y) * t - Math.sin(t * Math.PI) * leap.high;
      if (t < 1) return;
      win = toWin;
      along = leap.off;
      if (win && !clear(win, x)) return fall();
      return rest('sit', food || hunt > 0 ? .25 : random(1, 3));
    }

    if (win && !visible(win)) return fall();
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
    season.tread(win, x);

    // A cursor moving about nearby is worth chasing, for a while.
    hunt -= dt;
    bored -= dt;
    mouse.moved *= Math.exp(-1.5 * dt);
    if (!mouse.on || food) hunt = 0;
    else if (bored < 0 && doing !== 'sleep' && doing !== 'eat' && mouse.moved > 160 && Math.hypot(mouse.x - x, mouse.y - y) < 380) {
      hunt = random(6, 9);
      bored = hunt + random(12, 22);
      say('!');
      return chase();
    }
    if (hunt > 0 && doing === 'walk') {
      const [a, b] = win ? edges(win) : ground();
      target = clamp(mouse.x, a, b);
    }

    if (doing === 'walk') {
      const [a, b] = win ? edges(win) : ground();
      target = clamp(target, a, b);
      const step = Math.min((food || hunt > 0 ? 170 : 52) * dt, Math.abs(target - x));
      if (Math.abs(target - x) > 1) facing = Math.sign(target - x);
      x += step * Math.sign(target - x);
      steps += step;
      if (win) along = x - win.offsetLeft;
      if (Math.abs(target - x) < 1) choose();
    } else if ((left -= dt) < 0) {
      if (doing === 'eat') {
        fillBowl(false);
        say('♥');
        return rest('sit', 3);
      }
      choose();
    }
  }

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, .1);
    last = now;
    const show = here && isDesk() && !windows.some(w => !w.hidden && w.classList.contains('full'));
    if (pet.hidden === show) pet.hidden = bowl.hidden = !show;
    if (!show) return letGo();
    if (!placed) {
      placed = true;
      x = ground()[1] - 60;
    }
    bowl.style.transform = `translate(${main.clientWidth - 44}px, ${main.clientHeight - 23}px)`;
    if (still.matches) {
      doing = 'sit';
      win = null;
      x = ground()[1] - 60;
      y = main.clientHeight;
    } else update(dt);
    paint();
  }

  pet.onclick = () => {
    if (['jump', 'eat', 'held'].includes(doing)) return;
    if (doing !== 'sleep' && root.dataset.theme === 'godzilla') {
      breath.className = '';
      void breath.offsetWidth;
      breath.className = 'on';
      return still.matches || rest('sit', 1.2);
    }
    say(doing === 'sleep' ? '?' : words[root.dataset.theme] ?? '♥');
    if (!still.matches) jump(win, x);
  };

  pet.addEventListener('pointerdown', e => {
    if (e.button !== 2 || still.matches) return;
    pet.setPointerCapture(e.pointerId);
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    win = leap = null;
    doing = 'held';
    say('!?');
  });
  pet.addEventListener('pointerup', letGo);
  pet.addEventListener('lostpointercapture', letGo);
  // The menu opens on release on Windows and on press elsewhere.
  document.addEventListener('contextmenu', e => {
    if (doing === 'held' || performance.now() - carried < 200) e.preventDefault();
  });

  function fillBowl(on) {
    food = on;
    bowl.firstChild.innerHTML = bowlArt(on);
  }

  // Returns whether the cat is around to eat it.
  function feed() {
    if (!here || !isDesk()) return false;
    if (still.matches) say('♥');
    else if (!food) {
      fillBowl(true);
      hunt = 0;
      if (doing !== 'jump' && doing !== 'held') { say('!'); choose(); }
    }
    return true;
  }
  bowl.onclick = feed;
  const label = () => { pet.title = holdLabel?.() ?? ''; bowl.title = feedLabel(); bowl.setAttribute('aria-label', bowl.title); };
  label();
  fillBowl(false);

  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    if (mouse.on) mouse.moved += Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y);
    mouse.on = !e.buttons;       // not while a window is being dragged
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    if (!(e.buttons & 2)) letGo();   // in case the release was missed
  });
  root.addEventListener('pointerleave', () => { mouse.on = false; });

  bowl.hidden = pet.hidden = true;
  main.append(bowl, pet);
  requestAnimationFrame(loop);

  // Send the cat away or call it back. Returns whether it is here now.
  function toggle() {
    here = !here;
    try { localStorage.setItem('cat', here ? 'here' : 'away'); } catch {}
    return here;
  }
  return { toggle, feed, label };
}
