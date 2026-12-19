// A small shell for getting around the site. What it prints about me is read
// from the page itself, so there is only one copy to keep up to date.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const log = $('#term-log');
const input = $('#term-input');
const text = el => el.textContent.replace(/\s+/g, ' ').trim();

// Lines can be strings or DOM nodes. Nothing typed is ever parsed as HTML.
function print(...lines) {
  for (const line of lines) {
    const p = document.createElement('p');
    p.append(line);
    log.append(p);
  }
  log.parentElement.scrollTop = log.parentElement.scrollHeight;
}

function anchor(label, href) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = label;
  return a;
}

export function startTerminal({ windows, openWindow, closeWindow, showProject, themes, getTheme, setTheme, toggleCrt, toggleCat, isDesk, playEffect, shutDown }) {
  const projects = $$('.files button').map(b => [text(b), b.dataset.show]);
  const nicknames = { thesis: 'p-resumes', resumes: 'p-resumes', liver: 'p-liver', search: 'p-search' };

  function openAnything(name) {
    const wanted = name.toLowerCase();
    if (!wanted) return print('Open what? Try: open projects, open thesis, open game');
    if (windows.includes(wanted)) {
      openWindow(wanted);
      return print(`Opening ${wanted}.`);
    }
    const project = nicknames[wanted] ?? projects.find(([label], i) => label.toLowerCase() === wanted || String(i + 1) === wanted)?.[1];
    if (project) {
      showProject(project);
      return print(`Opening ${text($(`#${project} h3`))}.`);
    }
    const profile = $$('.shortcuts a').find(a => a.host !== location.host && text(a).toLowerCase() === wanted);
    if (profile) return print(anchor(profile.href, profile.href));
    print(`There's no "${name}" here. Type ls to see what there is.`);
  }

  const commands = {
    help: ['list the commands', () => print(...Object.entries(commands).filter(([, c]) => c[0]).map(([n, c]) => `${n.padEnd(10)}${c[0]}`))],
    whoami: ['who I am', () => print(text($('h1 .hidden')), text($('.sub')), '', ...$$('#about p').map(text))],
    ls: ['list the windows', () => print(windows.join('  '))],
    projects: ['list my projects', () => print(...projects.map(([label], i) => `${i + 1}  ${label}`), 'Type open and a number to read one.')],
    open: ['open a window or project, e.g. open thesis', openAnything],
    contact: ['where to find me', () => print(...$$('.shortcuts a').filter(a => a.host !== location.host).map(a => anchor(a.href, a.href)))],
    theme: ['change the colours, e.g. theme godzilla', name => {
      const pick = name.toLowerCase();
      if (!pick) return print(`Now: ${getTheme()}`, `Available: ${themes.join(', ')}`);
      if (!themes.includes(pick)) return print(`No theme called "${name}". Available: ${themes.join(', ')}`);
      setTheme(pick);
      print(`Theme set to ${pick}.`);
    }],
    effect: ["play this theme's effect", () => { playEffect(); print('Done.'); }],
    cat: ['send the cat away or call it back', () => print(!isDesk() ? 'The cat needs a bigger screen.' : toggleCat() ? 'The cat is back.' : 'The cat left.')],
    crt: ['turn the screen effect on or off', () => print(`CRT ${toggleCrt() ? 'on' : 'off'}.`)],
    clear: ['clear the screen', () => log.replaceChildren()],
    exit: ['close the terminal', () => closeWindow('terminal')],
    shutdown: ['turn it all off', () => shutDown()],
    sudo: ['', () => print('Nice try.')]
  };

  function run(line) {
    const [name, ...rest] = line.trim().split(/\s+/);
    const typed = document.createElement('span');
    typed.className = 'typed';
    typed.textContent = `> ${line}`;
    print(typed);
    if (!name) return;
    const command = Object.hasOwn(commands, name.toLowerCase()) && commands[name.toLowerCase()];
    if (command) command[1](rest.join(' '));
    else print(`${name}: command not found. Type help for the list.`);
  }

  const history = [];
  let at = 0;
  $('#term-form').addEventListener('submit', e => {
    e.preventDefault();
    if (input.value.trim()) history.push(input.value);
    at = history.length;
    run(input.value);
    input.value = '';
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      at = Math.max(0, Math.min(history.length, at + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[at] ?? '';
    } else if (e.key === 'Tab' && !e.shiftKey && input.value) {
      // Complete when there is exactly one match; otherwise Tab moves on as usual.
      const words = input.value.split(' '), last = words.pop().toLowerCase();
      const pool = !words.length ? Object.keys(commands).filter(n => commands[n][0])
        : words[0] === 'theme' ? themes
        : words[0] === 'open' ? [...windows, ...Object.keys(nicknames)] : [];
      const hits = pool.filter(n => n.startsWith(last) && n !== last);
      if (last && hits.length === 1) {
        e.preventDefault();
        input.value = [...words, hits[0]].join(' ');
      }
    }
  });

  // Click anywhere in the window to type, unless selecting text.
  $('#terminal .body').addEventListener('click', e => {
    if (!e.target.closest('a') && getSelection().isCollapsed) input.focus({ preventScroll: true });
  });

  print('Type help to see what you can do here.');
}
