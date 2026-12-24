// Spot the hallucination: one of the four extracted facts isn't in the resume.
// The resumes and the "model output" were written for the game.
import { t, onLang } from './lang.js';

const rounds = [
  {
    resume: 'Data analyst at a food distributor, 2021 to 2023. Built the weekly sales reports in SQL and Power BI. BSc Statistics, 2021.',
    facts: [['Job title', 'Data analyst'], ['Years', '2021 to 2023'], ['Degree', 'BSc Statistics']],
    fake: ['Skills', 'SQL, Power BI, Python'],
    why: 'Python is never mentioned. Plenty of analysts use it, so the guess looks normal, which makes it easy to miss.'
  },
  {
    resume: 'Junior nurse at a city clinic since March 2022. Trained four new starters. Speaks French and Arabic.',
    facts: [['Role', 'Junior nurse'], ['Started', 'March 2022'], ['Languages', 'French, Arabic']],
    fake: ['Leadership', 'Managed a team of four'],
    why: 'They trained four people. Managing a team is a different job, and a bigger claim.'
  },
  {
    resume: 'Backend developer. Moved a payments service from PHP to Go, and response time fell from 900 ms to 300 ms. Left in 2024 to study.',
    facts: [['Programming languages', 'PHP, Go'], ['Result', 'Response time cut by about 67%'], ['Left', '2024']],
    fake: ['Reason for leaving', 'Moved to a senior role'],
    why: "They left to study. The 67% isn't written in the resume either, but it follows from the numbers, so it's supported."
  },
  {
    resume: 'MSc Computer Science, expected 2026. Courses in machine learning and databases. Volunteer maths tutor on weekends.',
    facts: [['Courses', 'Machine learning, databases'], ['Expected', '2026'], ['Volunteering', 'Maths tutor']],
    fake: ['Highest completed degree', 'MSc Computer Science'],
    why: "The degree is real but it isn't finished. The words match the resume and the claim is still wrong, so simple text matching would let it through."
  },
  {
    resume: 'Warehouse lead, 2018 to 2024. Ran the night shift for 12 people. Forklift licence. Introduced barcode scanning, which reduced picking errors.',
    facts: [['Team size', '12'], ['Time in role', 'About 6 years'], ['Licence', 'Forklift']],
    fake: ['Achievement', 'Cut picking errors by 30%'],
    why: 'Errors did go down, but nobody said by how much. The number was made up.'
  }
];

const box = document.querySelector('#game-box');
const make = (tag, props = {}, ...children) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
};
const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);

export function startGame({ openThesis }) {
  let round = 0, score = 0;
  let before = 0;     // score when this round began
  let redraw = null;

  function ask(focus) {
    before = score;
    redraw = () => { score = before; ask(false); };
    const { resume, facts, fake, why } = rounds[round];
    const heading = make('h3', { textContent: t('Resume {n} of {total}', { n: round + 1, total: rounds.length }), tabIndex: -1 });
    const result = make('div', { className: 'result' });
    result.setAttribute('role', 'status');
    const options = make('div', { className: 'facts' });
    for (const fact of shuffle([...facts, fake])) {
      const button = make('button', { type: 'button' }, make('span', { className: 'tools', textContent: t(fact[0]) }), t(fact[1]));
      if (fact === fake) button.dataset.fake = '';
      button.onclick = () => {
        const right = fact === fake;
        score += right;
        for (const b of options.children) {
          b.disabled = true;
          if ('fake' in b.dataset) b.append(make('em', { textContent: t('invented') }));
        }
        button.classList.add('picked');
        const next = make('button', { type: 'button', className: 'key', textContent: t(round + 1 < rounds.length ? 'Next resume' : 'See my score') });
        next.onclick = () => { round++; round < rounds.length ? ask(true) : finish(); };
        result.append(make('p', {}, make('strong', { textContent: t(right ? 'Right.' : 'Not that one.') + ' ' }), t(why)), next);
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest' });
      };
      options.append(button);
    }
    box.replaceChildren(
      heading,
      make('blockquote', { textContent: t(resume) }),
      make('p', { textContent: t('A model pulled out these four facts. Which one did it invent?') }),
      options, result
    );
    if (focus) heading.focus({ preventScroll: true });
    box.parentElement.scrollTop = 0;
  }

  function finish(focus = true) {
    redraw = () => finish(false);
    const heading = make('h3', { textContent: t('You caught {score} of {total}', { score, total: rounds.length }), tabIndex: -1 });
    const thesis = make('button', { type: 'button', className: 'key', textContent: t('Read about the thesis') });
    thesis.onclick = openThesis;
    const again = make('button', { type: 'button', className: 'key', textContent: t('Play again') });
    again.onclick = () => { round = score = 0; ask(true); };
    box.replaceChildren(
      heading,
      make('p', { textContent: t("My part of the master's thesis was getting software to make this check: is what the model extracted actually in the resume? I compared five ways of doing it.") }),
      make('div', { className: 'keys' }, thesis, again)
    );
    if (focus) heading.focus({ preventScroll: true });
  }

  onLang(() => redraw());
  ask(false);
}
