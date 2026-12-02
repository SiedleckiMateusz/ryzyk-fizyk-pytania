import { test } from 'node:test';
import assert from 'node:assert/strict';
import { availableQuestions, drawQuestion, parseQuestions } from './questions.js';

test('czyta CSV z Excela, cytowanie, BOM i wielowierszowe pola', () => {
  const rows = parseQuestions('\uFEFF"pytanie";"odpowiedz"\r\n"Co; to?";"Tekst ""w cudzysłowie""\r\nDrugi wiersz"\r\n');
  assert.equal(rows[0].question, 'Co; to?');
  assert.equal(rows[0].answer, 'Tekst "w cudzysłowie"\r\nDrugi wiersz');
});

test('obsługuje przecinki, puste wiersze i powtarzające się pary', () => {
  const rows = parseQuestions('pytanie,odpowiedz\n"Pytanie, które?",Tak\n\n"Pytanie, które?",Tak\n');
  assert.equal(rows.length, 2);
  assert.notEqual(rows[0].id, rows[1].id);
  assert.deepEqual(parseQuestions('pytanie,odpowiedz\nInne,Nie\n"Pytanie, które?",Tak\n')[1].id, rows[0].id);
});

test('odrzuca nieprawidłowy nagłówek, rekordy i cytowanie', () => {
  for (const csv of [
    'zly,odpowiedz\nx,y', 'pytanie,odpowiedz\nx,', 'pytanie,odpowiedz\nx,y,z',
    'pytanie,odpowiedz\n"x,y', 'pytanie,odpowiedz\n"x"z,y', 'pytanie,odpowiedz\n'
  ]) assert.throws(() => parseQuestions(csv));
});

test('losuje tylko nieużyte i po resecie przywraca pełną pulę', () => {
  const questions = parseQuestions('pytanie,odpowiedz\nA,1\nB,2\n');
  const used = new Set([questions[0].id]);
  assert.equal(drawQuestion(questions, used, () => 0).question, 'B');
  used.add(questions[1].id);
  assert.equal(drawQuestion(questions, used), null);
  used.clear();
  assert.equal(availableQuestions(questions, used).length, 2);
  assert.equal(drawQuestion(questions, used, () => 0.99).question, 'B');
});
