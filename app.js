import { availableQuestions, drawQuestion, parseQuestions } from './questions.js';

const elements = Object.fromEntries(
  ['count', 'question', 'answer-box', 'answer', 'reveal', 'mark', 'draw', 'reset', 'status']
    .map(id => [id, document.getElementById(id)])
);
const storageKey = 'ryzyk-fizyk-used-v1';
let questions = [];
let used = new Set();
let current = null;
let revealed = false;
let storageAvailable = false;

function render() {
  const remaining = availableQuestions(questions, used).length;
  elements.count.textContent = `Pozostało pytań: ${remaining} z ${questions.length}`;
  elements.question.textContent = current?.question || 'Wszystkie pytania zostały użyte. Zresetuj oznaczenia, aby zacząć od nowa.';
  elements['answer-box'].hidden = !current || !revealed;
  elements.answer.textContent = current?.answer || '';
  elements.reveal.disabled = !current || revealed;
  elements.mark.disabled = !current || !revealed || used.has(current.id) || !storageAvailable;
  elements.draw.disabled = remaining === 0;
  elements.reset.disabled = used.size === 0 || !storageAvailable;
}

function save(next) {
  try {
    localStorage.setItem(storageKey, JSON.stringify([...next]));
    used = next;
    return true;
  } catch {
    elements.status.textContent = 'Nie udało się zapisać oznaczeń w przeglądarce. Sprawdź ustawienia pamięci witryny.';
    return false;
  }
}

function draw() {
  current = drawQuestion(questions, used);
  revealed = false;
  if (storageAvailable) elements.status.textContent = '';
  render();
}

elements.reveal.addEventListener('click', () => {
  revealed = true;
  render();
});
elements.mark.addEventListener('click', () => {
  const next = new Set(used);
  next.add(current.id);
  if (save(next)) {
    elements.status.textContent = 'Pytanie oznaczone jako użyte.';
    render();
  }
});
elements.draw.addEventListener('click', draw);
elements.reset.addEventListener('click', () => {
  if (!window.confirm('Usunąć wszystkie oznaczenia użytych pytań?')) return;
  if (save(new Set())) {
    draw();
    elements.status.textContent = 'Oznaczenia zostały zresetowane.';
  }
});

async function start() {
  try {
    const response = await fetch('./questions.csv', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`Nie udało się pobrać pliku CSV (HTTP ${response.status}).`);
    questions = parseQuestions(await response.text());
  } catch (error) {
    elements.question.textContent = 'Nie udało się wczytać pytań.';
    elements.status.textContent = `${error.message} Sprawdź plik questions.csv i uruchom stronę przez serwer HTTP.`;
    return;
  }
  try {
    const raw = localStorage.getItem(storageKey);
    const saved = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(saved) || !saved.every(id => typeof id === 'string')) {
      throw new Error('Nieprawidłowy format zapisanych oznaczeń.');
    }
    used = new Set(saved);
    storageAvailable = true;
  } catch {
    elements.status.textContent = 'Nie udało się odczytać zapisanych oznaczeń. Sprawdź pamięć witryny; oznaczanie jest niedostępne.';
  }
  current = drawQuestion(questions, used);
  render();
}

start();
