// The name floats on a slow wave, lifts under the cursor, and every few seconds
// scrambles and spells itself out again.
const GLYPHS = '#%&$@*+=?/<>0123456789';
const still = matchMedia('(prefers-reduced-motion: reduce)');

export function startName(button) {
  const name = button.textContent;

  // Screen readers get the plain text; the moving letters are decoration.
  const plain = document.createElement('span');
  plain.className = 'hidden';
  plain.textContent = name;
  const art = document.createElement('span');
  art.setAttribute('aria-hidden', 'true');
  const letters = [];
  name.split(' ').forEach((word, i) => {
    if (i) art.append(' ');
    const box = document.createElement('span');
    box.className = 'word';
    for (const c of word) {
      const el = document.createElement('span');
      el.textContent = c;
      box.append(el);
      letters.push({ el, c, lift: 0 });
    }
    art.append(box);
  });
  button.replaceChildren(plain, art);

  const mouse = { x: -999, y: -999 };
  let time = 0, last = 0;
  let scrambleAt = 4;  // when the next scramble starts
  let hopAt = -9;      // when the name was last clicked

  function write(letter, c) {
    if (letter.el.textContent !== c) letter.el.textContent = c;
  }

  function reset() {
    letters.forEach(l => {
      write(l, l.c);
      l.el.style.transform = '';
      l.el.classList.remove('near');
    });
  }

  function loop(now) {
    if (still.matches) return;
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, .1);
    last = now;
    time += dt;

    // Measure everything first, then move it.
    const spots = letters.map(({ el }) => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2, r.height];
    });
    letters.forEach((l, i) => {
      const [x, y, size] = spots[i];
      const far = Math.hypot(x - mouse.x, y - l.lift - mouse.y) / size;
      const near = Math.exp(-far * far * 1.2);
      const hop = time - hopAt - i * .035;
      const goal = Math.sin(time * 1.7 - i * .45) * size * .055 - near * size * .26
        - (hop > 0 && hop < .4 ? Math.sin(hop / .4 * Math.PI) * size * .45 : 0);
      l.lift += (goal - l.lift) * Math.min(1, dt * 16);
      l.el.style.transform = `translateY(${l.lift.toFixed(1)}px)`;
      l.el.classList.toggle('near', near > .45);

      const turn = time - scrambleAt - i * .05;
      const mixed = turn > 0 && turn < .35;
      if (!mixed) write(l, l.c);
      else if (Math.random() < dt * 22 || l.el.textContent === l.c) write(l, GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
    });
    if (time > scrambleAt + letters.length * .05 + .5) scrambleAt = time + 6 + Math.random() * 5;
  }

  function start() {
    reset();
    last = performance.now();
    if (!still.matches) requestAnimationFrame(loop);
  }

  document.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });
  document.documentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  button.addEventListener('click', () => { hopAt = time; });
  still.addEventListener('change', start);
  start();
}
