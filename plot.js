// The desktop background: marks falling like snow past a decision boundary.
// Crosses belong above the line and circles below it. Visitors can drop their
// own points, and the line is refitted to them while they watch.
const canvas = document.querySelector('#plot');
const ctx = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)');
const TAU = 2 * Math.PI;

const flakes = Array.from({ length: 150 }, () => ({
  x: Math.random(), y: Math.random(), speed: 8 + 14 * Math.random(),
  sway: 4 + 10 * Math.random(), phase: TAU * Math.random()
}));

let W = 0, H = 0;
let time = 0;          // seconds, drives the wave
let fall = 0;          // seconds, drives the marks; runs faster in the Matrix effect
let swell = 1;         // the wave calms down once there are points to fit
let ripples = [];
let effect = '', effectEnds = 0, effectLevel = 0;
const mouse = { x: 0, y: 0, toX: 0, toY: 0, near: 0, on: false };

/* ---- the model ----
   The boundary is y = line(x) + a weighted sum of Gaussian bumps. The weights
   are fitted by regularised logistic regression, a few gradient steps a frame.
   Positions are fractions of the screen, so points survive a resize. */
const BUMPS = 14, WIDTH = .07, SOFT = .03, MAX_POINTS = 60;
let points = [];       // { x, y, below } where below is true for circles
let weights = new Array(BUMPS).fill(0);
let shown = new Array(BUMPS).fill(0);
const bump = (j, x) => Math.exp(-(((x - j / (BUMPS - 1)) / WIDTH) ** 2) / 2);
const bend = (w, x) => w.reduce((sum, v, j) => sum + v * bump(j, x), 0);
const line = x => .72 - .3 * x;

function train(steps) {
  if (!points.length) { weights.fill(0); return; }
  const rate = 1 / (1 + points.length * .6 / SOFT ** 2);
  const inputs = points.map(p => weights.map((_, j) => bump(j, p.x)));
  for (let n = 0; n < steps; n++) {
    const grad = weights.slice();
    points.forEach((p, i) => {
      const f = line(p.x) + inputs[i].reduce((sum, v, j) => sum + v * weights[j], 0);
      const side = p.below ? 1 : -1;
      const pull = side / (1 + Math.exp(side * (p.y - f) / SOFT)) / SOFT;
      inputs[i].forEach((v, j) => { grad[j] += pull * v; });
    });
    weights = weights.map((v, j) => v - rate * grad[j]);
  }
}

const correct = () => points.filter(p => (p.y > line(p.x) + bend(weights, p.x)) === p.below).length;

/* ---- drawing ---- */
function edge(px) {
  const x = px / W;
  let y = line(x) + bend(shown, x) +
    swell * (.06 * Math.sin(x * 7 - time * .6) + .02 * Math.sin(x * 15 + time * .4));
  y *= H;
  for (const r of ripples) {
    const age = time - r.start, d = Math.abs(px - r.x) - 420 * age;
    y += r.size * Math.exp(-1.1 * age - (d / 70) ** 2) * Math.cos(d / 22);
  }
  return y;
}

function curve(offset) {
  ctx.beginPath();
  for (let i = 0; i <= 120; i++) ctx.lineTo(W * i / 120, edge(W * i / 120) + offset);
  ctx.stroke();
}

function mark(x, y, r, below) {
  if (below) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
  else { ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); }
}

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ0123456789:.=*+<>';
function glyphs(x, y, i, color) {
  for (let j = 0; j < 8; j++) {
    ctx.globalAlpha = effectLevel * (1 - j / 8);
    ctx.fillStyle = j ? color.main : color.bright;
    ctx.fillText(GLYPHS[(i * 7 + j * 13 + Math.floor(time * 5 + i)) % GLYPHS.length], x, y - j * 16);
  }
}

function baguette(x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 5.5, 0, 0, TAU);
  ctx.fillStyle = '#c98a45';
  ctx.fill();
  ctx.beginPath();
  for (const cut of [-10, -3, 4, 11]) { ctx.moveTo(cut - 2, 3); ctx.lineTo(cut + 2, -3); }
  ctx.strokeStyle = '#f3d6a2';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function equaliser(color) {
  const step = 22, beat = Math.exp(-4 * (time * 2.2 % 1));
  ctx.globalAlpha = effectLevel;
  for (let i = 0; i * step < W; i++) {
    const level = (.2 + .8 * Math.abs(Math.sin(i * .9 + time * 4) * Math.sin(i * .37 - time * 2.3))) * (.55 + .45 * beat);
    const blocks = Math.round(H * .3 * level * effectLevel / 9), base = edge(i * step + 8);
    for (let b = 0; b < blocks; b++) {
      ctx.fillStyle = b === blocks - 1 ? color.accent : color.main;
      ctx.fillRect(i * step + 3, base - 9 * (b + 1), 16, 6);
    }
  }
}

function draw() {
  W = innerWidth;
  H = innerHeight - 48;
  const scale = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(W * scale) || canvas.height !== Math.round(H * scale)) {
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, W, H);

  const css = getComputedStyle(document.documentElement);
  const color = Object.fromEntries(['main', 'bright', 'accent', 'dim'].map(n => [n, css.getPropertyValue('--' + n).trim()]));

  const places = flakes.map(f => {
    let x = f.x * W + f.sway * Math.sin(fall * .5 + f.phase);
    let y = (f.y * H + f.speed * fall) % (H + 12) - 6;
    const dx = x - mouse.x, dy = y - mouse.y, dist = Math.hypot(dx, dy) || 1;
    if (dist < 150) {
      const push = 70 * mouse.near * (1 - dist / 150) ** 2 / dist;
      x += dx * push;
      y += dy * push;
    }
    return [x, y];
  });

  const swap = effect === 'matrix' || effect === 'teto' ? effectLevel : 0;
  ctx.globalAlpha = .6 * (1 - swap);
  ctx.strokeStyle = color.dim;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const [x, y] of places) {
    // Marks shrink away at the line and come out the other side as circles.
    const d = y - edge(x), r = 4 * Math.min(1, Math.abs(d) / 46);
    if (r > .4) mark(x, y, r, d > 0);
  }
  ctx.stroke();

  if (swap && effect === 'matrix') {
    ctx.font = '15px "IBM Plex Mono", monospace';
    places.forEach(([x, y], i) => glyphs(x, y, i, color));
  } else if (swap) {
    ctx.globalAlpha = swap;
    places.forEach(([x, y], i) => i % 2 && baguette(x, y, flakes[i].phase + fall * .3));
  }
  if (effect === 'miku') equaliser(color);

  ctx.globalAlpha = .6;
  ctx.strokeStyle = color.dim;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 8]);
  curve(-40);
  curve(40);
  ctx.setLineDash([]);
  ctx.lineWidth = 2;
  if (points.length) { ctx.globalAlpha = 1; ctx.strokeStyle = color.main; }
  curve(0);

  ctx.globalAlpha = 1;
  ctx.strokeStyle = color.bright;
  ctx.beginPath();
  points.forEach(p => mark(p.x * W, p.y * H, 6, p.below));
  ctx.stroke();
}

/* ---- the loop, about 30 frames a second ---- */
let frame = 0, last = 0, running = false, onStop = null;

function step(now) {
  frame = requestAnimationFrame(step);
  if (now - last < 30) return;
  const dt = Math.min((now - last) / 1000, .1), ease = speed => 1 - Math.exp(-speed * dt);
  last = now;
  time += dt;
  fall += dt * (effect === 'matrix' ? 1 + 8 * effectLevel : effect === 'teto' ? 1 + 3 * effectLevel : 1);
  swell += ((points.length ? .2 : 1) - swell) * ease(2);
  train(12);
  shown = shown.map((v, j) => v + (weights[j] - v) * ease(5));
  mouse.x += (mouse.toX - mouse.x) * ease(8);
  mouse.y += (mouse.toY - mouse.y) * ease(8);
  mouse.near += ((mouse.on ? 1 : 0) - mouse.near) * ease(4);
  ripples = ripples.filter(r => time - r.start < 4);
  if (effect) {
    const on = time < effectEnds;
    effectLevel += ((on ? 1 : 0) - effectLevel) * ease(4);
    if (!on && effectLevel < .03) clearEffect();
  }
  draw();
}

function clearEffect() {
  effect = '';
  effectLevel = 0;
  onStop?.();
}

// With reduced motion there is no loop, only a redraw when something changes.
function refresh() {
  if (!running || !still.matches) return;
  train(3000);
  shown = weights.slice();
  swell = points.length ? .2 : 1;
  draw();
}

export function setRunning(on) {
  running = on;
  cancelAnimationFrame(frame);
  if (!on) return;
  if (still.matches) return refresh();
  last = performance.now();
  draw();
  frame = requestAnimationFrame(step);
}

export function ripple(x, size = 22) {
  if (!still.matches) ripples.push({ x, size, start: time });
}

export function playEffect(name, seconds, done) {
  effect = name;
  onStop = done;
  effectEnds = time + seconds;
  if (!still.matches) return;
  effectLevel = 1;
  refresh();
  setTimeout(() => { clearEffect(); refresh(); }, seconds * 1000);
}

export function stopEffect() {
  if (effect) clearEffect();
  refresh();
}

export function addPoints(list) {
  points = [...points, ...list].slice(-MAX_POINTS);
  train(600);
  refresh();
  return [correct(), points.length];
}

export function clearPoints() {
  points = [];
  train(1);
  refresh();
}

// Two noisy groups that the straight line can't separate.
export function examplePoints() {
  const shape = TAU * Math.random(), noise = () => (Math.random() - .5) * .04;
  return Array.from({ length: 16 }, (_, i) => {
    const x = .03 + .94 * i / 15, below = i % 2 === 1;
    return { x, y: line(x) + .13 * Math.sin(x * 9 + shape) + (below ? .08 : -.08) + noise(), below };
  });
}

export function onBackgroundClick(handler) {
  canvas.addEventListener('pointerdown', e => {
    if (e.button) return;
    ripple(e.clientX);
    handler(e.clientX / W, e.clientY / H);
  });
}

document.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  mouse.toX = e.clientX;
  mouse.toY = e.clientY;
  if (!mouse.on) { mouse.x = mouse.toX; mouse.y = mouse.toY; }
  mouse.on = true;
});
document.documentElement.addEventListener('pointerleave', () => { mouse.on = false; });
still.addEventListener('change', () => setRunning(running));
