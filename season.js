// Seasonal weather for the desktop: snow in December, petals in April, leaves
// in October. It settles on top of the windows and slides off when they move.
const COL = 6;          // width of one column of a heap, in pixels
const TAU = 2 * Math.PI;
const kinds = {
  snow: { month: 11, count: 110, speed: [22, 50], deep: 15, colors: [] },
  petals: { month: 3, count: 45, speed: [20, 38], deep: 7, colors: ['#ffc4d8', '#f7a3c0', '#ffe3ec'] },
  leaves: { month: 9, count: 34, speed: [26, 48], deep: 9, colors: ['#d9772b', '#b5482a', '#d9a531'] }
};
export const seasons = Object.keys(kinds);

const random = (a, b) => a + Math.random() * (b - a);
// The same i always gives the same number from 0 to 1, so heaps don't flicker.
const fixed = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5; return v - Math.floor(v); };

export function startSeason({ main, windows, isDesk }) {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = document.createElement('canvas');
  canvas.id = 'season';
  canvas.setAttribute('aria-hidden', 'true');
  main.append(canvas);
  const ctx = canvas.getContext('2d');
  const panel = document.querySelector('#points');
  const power = document.querySelector('#power');

  const byDate = () => seasons.find(k => kinds[k].month === new Date().getMonth()) ?? '';
  let now = byDate();
  let W = 0, H = 0, last = 0, time = 0, theme = '', drawn = false;
  let flakes = [], loose = [];
  let heaps = new Map();  // element -> { h: height of each column, x, y }

  function fresh(anywhere) {
    const { speed } = kinds[now];
    return {
      x: random(0, W), y: anywhere ? random(0, H) : random(-40, -8), speed: random(...speed),
      sway: random(6, 22), phase: random(0, TAU), size: random(1, 2.6), tone: Math.floor(random(0, 3))
    };
  }

  // Deepest a column may get: heaps thin out towards both ends.
  const limit = (i, n) => kinds[now].deep * Math.min(1, (Math.min(i, n - 1 - i) + 1) / 5) * (.8 + .2 * Math.sin(i * .35));

  function drop(x, y, push) {
    if (loose.length < 220) loose.push({ x, y, vx: random(-30, 30) + push, vy: random(-50, 10), size: random(1, 2.6), phase: random(0, TAU), tone: Math.floor(random(0, 3)) });
  }

  // Let go of a share of a heap; it falls as loose pieces.
  function shed(heap, share, push = 0) {
    heap.h.forEach((v, i) => {
      if (!still.matches && Math.random() < v * share * .35) drop(heap.x + i * COL, heap.y - v, push);
      heap.h[i] = v * (1 - share);
    });
  }

  // Everything things can land on, furthest back first.
  function surfaces() {
    const box = panel.getBoundingClientRect();
    const list = [
      { el: main, x: 0, y: H, w: W, h: 0 },
      { el: panel, x: box.left, y: box.top, w: box.width, h: box.height },
      ...windows.filter(w => !w.hidden).sort((a, b) => a.style.zIndex - b.style.zIndex)
        .map(el => ({ el, x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }))
    ];
    for (const [el, heap] of heaps) {
      if (!list.some(s => s.el === el)) { shed(heap, 1); heaps.delete(el); }
    }
    for (const s of list) {
      const n = Math.max(2, Math.ceil(s.w / COL) + 1);
      let heap = heaps.get(s.el);
      if (!heap) {
        const start = still.matches ? .8 : .3;
        heap = { h: Array.from({ length: n }, (_, i) => limit(i, n) * start), x: s.x, y: s.y };
        heaps.set(s.el, heap);
      }
      while (heap.h.length < n) heap.h.push(0);
      heap.h.length = n;
      const far = Math.hypot(s.x - heap.x, s.y - heap.y);
      // A drag shakes it off. A bigger jump is the layout changing, so keep it.
      if (far > 2 && far < 220) shed(heap, Math.min(.5, far / 260), (s.x - heap.x) * 3);
      heap.x = s.x;
      heap.y = s.y;
      s.heap = heap;
    }
    return list;
  }

  function land(s, x) {
    const { h } = s.heap, at = Math.round((x - s.x) / COL);
    for (let j = -3; j <= 3; j++) {
      const i = at + j;
      if (i >= 0 && i < h.length) h[i] = Math.min(limit(i, h.length), h[i] + .8 * Math.exp(-j * j / 4));
    }
  }

  function move(dt, list) {
    flakes.forEach((f, k) => {
      const before = f.y;
      f.y += f.speed * dt;
      const x = f.x + f.sway * Math.sin(time * .7 + f.phase);
      const hit = list.findLast(s => x >= s.x && x <= s.x + s.w && f.y >= s.y && (s.el === main || f.y <= s.y + s.h));
      if (!hit) return;
      if (before <= hit.y + 3) land(hit, x);
      flakes[k] = fresh();
    });
    loose = loose.filter(p => {
      p.vy += 420 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      return p.y < H + 8;
    });
  }

  function piece(x, y, size, angle, tone) {
    if (now === 'snow') {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, TAU);
      ctx.fill();
      return;
    }
    const long = now === 'leaves' ? 6 : 4;
    ctx.fillStyle = kinds[now].colors[tone];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-long, 0);
    ctx.quadraticCurveTo(0, -long * .9, long, 0);
    ctx.quadraticCurveTo(0, long * .9, -long, 0);
    ctx.fill();
    ctx.restore();
  }

  function drawHeap({ x, y, w, heap: { h } }) {
    if (now !== 'snow') {
      h.forEach((v, i) => {
        for (let k = 0; k * 3 + 1.5 < v; k++) {
          const seed = i * 9 + k;
          if (fixed(seed) < .55) piece(x + Math.min(w - 5, Math.max(5, i * COL)), y - 1 - k * 2.5, 0, fixed(seed + .3) * 2 - 1, Math.floor(fixed(seed + .6) * 3));
        }
      });
      return;
    }
    ctx.beginPath();
    ctx.moveTo(x, y);
    h.forEach((v, i) => {
      const px = Math.min(x + w, x + i * COL), next = h[i + 1] ?? v;
      ctx.quadraticCurveTo(px, y - v, Math.min(x + w, px + COL / 2), y - (v + next) / 2);
    });
    ctx.lineTo(x + w, y);
    ctx.fill();
  }

  function draw(list) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = kinds.snow.color;
    ctx.globalAlpha = .75;
    if (!still.matches) flakes.forEach(f => piece(f.x + f.sway * Math.sin(time * .7 + f.phase), f.y, f.size, f.phase + time * .8, f.tone));
    ctx.globalAlpha = 1;
    // Back to front, each surface wipes what is behind it, then adds its heap.
    for (const s of list) {
      if (!still.matches && s.el.classList.contains('opening')) continue;
      ctx.clearRect(s.x, s.y, s.w, s.h);
      ctx.fillStyle = kinds.snow.color;
      drawHeap(s);
    }
    ctx.fillStyle = kinds.snow.color;
    loose.forEach(p => piece(p.x, p.y, p.size, p.phase + time * 4, p.tone));
  }

  function loop(t) {
    requestAnimationFrame(loop);
    const dt = Math.min((t - last) / 1000, .1);
    last = t;
    if (!now || !isDesk() || power.open) {
      if (drawn) ctx.clearRect(0, 0, W, H);
      drawn = false;
      return;
    }
    time += dt;
    const scale = Math.min(devicePixelRatio || 1, 2);
    if (W !== main.clientWidth || H !== main.clientHeight || canvas.width !== Math.round(W * scale)) {
      W = main.clientWidth;
      H = main.clientHeight;
      canvas.width = Math.round(W * scale);
      canvas.height = Math.round(H * scale);
      flakes = Array.from({ length: kinds[now].count }, () => fresh(true));
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    if (theme !== root.dataset.theme) {
      theme = root.dataset.theme;
      kinds.snow.color = getComputedStyle(canvas).color;
    }
    const list = surfaces();
    if (!still.matches) move(dt, list);
    draw(list);
    drawn = true;
  }
  requestAnimationFrame(loop);

  return {
    get: () => now,
    // 'auto' goes back to the calendar and 'off' stops it.
    set(name) {
      now = name === 'auto' ? byDate() : name === 'off' ? '' : name;
      heaps = new Map();
      loose = [];
      flakes = now ? Array.from({ length: kinds[now].count }, () => fresh(true)) : [];
    },
    // The cat presses the heap down where it stands. null means the taskbar.
    tread(win, x) {
      const heap = now && heaps.get(win ?? main);
      if (!heap) return;
      const at = Math.round((x - heap.x) / COL);
      for (let i = Math.max(0, at - 3); i <= at + 3 && i < heap.h.length; i++) {
        if (heap.h[i] > 5 && Math.random() < .08) drop(heap.x + i * COL, heap.y - heap.h[i], 0);
        heap.h[i] = Math.min(heap.h[i], Math.max(3, heap.h[i] * .85));
      }
    }
  };
}
