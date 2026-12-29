// The plain HTML worksheet supplies the same questions and answers without JavaScript.
const byId = id => document.getElementById(id);
const questions = [...byId('worksheet').children].map(el => ({
  title: el.querySelector('h2').textContent,
  description: el.querySelector('p').textContent,
  waits: el.dataset.values.split(',').map(Number),
  options: [...el.querySelectorAll('li')].map(li => li.textContent),
  answer: Number(el.dataset.answer),
  explanation: el.querySelector('details p').textContent
}));

let round, index, missed, answered;
const labels = ['A', 'B', 'C'];
const buttons = byId('answers');
const feedback = byId('feedback');
const next = byId('next');

function start(items, focus = true) {
  round = items;
  index = 0;
  missed = [];
  byId('results').hidden = true;
  byId('example').hidden = false;
  showQuestion(focus);
}

function showQuestion(focus) {
  const current = round[index];
  answered = false;
  const count = 'Question ' + (index + 1) + ' of ' + round.length;
  byId('counter').textContent = count;
  byId('progress').max = round.length;
  byId('progress').value = index;
  byId('question').textContent = current.title;
  byId('numbers').textContent = current.description;
  byId('bars').replaceChildren(...current.waits.map(minutes => {
    const bar = document.createElement('span');
    bar.style.height = (100 * minutes / Math.max(...current.waits)) + '%';
    const value = document.createElement('b');
    value.textContent = minutes;
    bar.append(value);
    return bar;
  }));
  buttons.replaceChildren(...current.options.map((text, i) => {
    const choice = document.createElement('button');
    const label = document.createElement('span');
    label.setAttribute('aria-hidden', 'true');
    label.textContent = labels[i];
    choice.append(label, text);
    choice.addEventListener('click', () => answer(i));
    return choice;
  }));
  feedback.replaceChildren();
  next.hidden = true;
  if (focus) {
    byId('question').focus({preventScroll: true});
    byId('practice').scrollIntoView({block:'start'});
  }
}

function answer(indexChosen) {
  if (answered) return;
  answered = true;
  const current = round[index];
  const right = current.answer === indexChosen;
  if (!right) missed.push(current);
  [...buttons.children].forEach((choice, i) => {
    choice.setAttribute('aria-disabled', 'true');
    choice.tabIndex = -1;
    if (i === current.answer) {
      choice.className = 'correct';
      choice.firstChild.textContent = '✓';
    } else if (i === indexChosen) {
      choice.className = 'incorrect';
      choice.firstChild.textContent = '×';
    }
  });
  const verdict = document.createElement('strong');
  verdict.textContent = right ? 'Correct. ' : 'Not quite. ';
  feedback.append(verdict, current.explanation);
  byId('progress').value = index + 1;
  next.textContent = index === round.length - 1 ? 'See results' : 'Next question';
  next.hidden = false;
  next.scrollIntoView({block: 'nearest'});
}

next.addEventListener('click', () => {
  if (!answered) return;
  index++;
  if (index < round.length) return showQuestion(true);
  byId('example').hidden = true;
  byId('results').hidden = false;
  byId('result-title').textContent = (round.length - missed.length) + ' of ' + round.length + ' correct this round';
  byId('summary').textContent = missed.length
    ? 'Review the notes below, then try the questions you missed.'
    : 'You got every question this round. Try the paper exercise below with a different wait time.';
  byId('retry').hidden = missed.length === 0;
  byId('result-title').focus();
});
byId('again').addEventListener('click', () => start(questions));
byId('retry').addEventListener('click', () => start(missed));
start(questions, false);
byId('worksheet').hidden = true;
