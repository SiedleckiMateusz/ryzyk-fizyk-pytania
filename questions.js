function parseRows(text, delimiter) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  let closedQuote = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          quoted = false;
          closedQuote = true;
        }
      } else {
        field += char;
      }
    } else if (char === delimiter) {
      row.push(field);
      field = '';
      closedQuote = false;
    } else if (char === '\r' || char === '\n') {
      if (char === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      closedQuote = false;
    } else if (char === '"' && field === '' && !closedQuote) {
      quoted = true;
    } else if (char === '"' || closedQuote) {
      throw new Error('Nieprawidłowe cudzysłowy w pliku CSV.');
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error('Niezamknięte pole w pliku CSV.');
  if (field !== '' || row.length || closedQuote) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export function parseQuestions(text) {
  text = text.replace(/^\uFEFF/, '');
  let quoted = false;
  let delimiter = ',';
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '"') {
      if (quoted && text[i + 1] === '"') i++;
      else quoted = !quoted;
    } else if (!quoted && (text[i] === ',' || text[i] === ';')) {
      delimiter = text[i];
      break;
    } else if (!quoted && (text[i] === '\n' || text[i] === '\r')) {
      break;
    }
  }
  const rows = parseRows(text, delimiter);
  const header = rows.shift();
  if (!header || header.length !== 2 ||
      header[0].trim() !== 'pytanie' || header[1].trim() !== 'odpowiedz') {
    throw new Error('Nagłówek CSV musi zawierać kolumny pytanie i odpowiedz.');
  }
  const occurrences = new Map();
  const questions = [];
  for (const [index, row] of rows.entries()) {
    if (row.length === 1 && row[0].trim() === '') continue;
    if (row.length !== 2 || !row[0].trim() || !row[1].trim()) {
      throw new Error(`Nieprawidłowe pytanie lub odpowiedź w rekordzie ${index + 2}.`);
    }
    const question = row[0].trim();
    const answer = row[1].trim();
    const pair = JSON.stringify([question, answer]);
    const occurrence = occurrences.get(pair) || 0;
    occurrences.set(pair, occurrence + 1);
    questions.push({ question, answer, id: JSON.stringify([question, answer, occurrence]) });
  }
  if (!questions.length) throw new Error('Plik CSV nie zawiera pytań.');
  return questions;
}

export function availableQuestions(questions, used) {
  return questions.filter(item => !used.has(item.id));
}

export function drawQuestion(questions, used, random = Math.random) {
  const available = availableQuestions(questions, used);
  return available.length ? available[Math.floor(random() * available.length)] : null;
}
