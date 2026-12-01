const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createChecker } = require('../plugin/src/checker.js');

const dict = (ext) => fs.readFileSync(path.join(__dirname, '../plugin/dict/en_US.' + ext), 'utf8');
const checker = createChecker({ aff: dict('aff'), dic: dict('dic') });
const words = (text, opts) => checker.check(text, opts).map((t) => t.word);

test('returns misspelled words with their position in the text', () => {
  assert.deepEqual(checker.check('Helo there wrold'), [
    { word: 'Helo', start: 0, end: 4, kind: 'misspelled' },
    { word: 'wrold', start: 11, end: 16, kind: 'misspelled' },
  ]);
});

test('accepts contractions and possessives, with straight or curly apostrophes', () => {
  assert.deepEqual(words("Don't touch the designer's file"), []);
  assert.deepEqual(words('Don’t touch the designer’s file'), []);
});

test('flags a misspelled contraction as one word, keeping the original apostrophe', () => {
  assert.deepEqual(checker.check('I dnt’t know'), [
    { word: 'dnt’t', start: 2, end: 7, kind: 'misspelled' },
  ]);
});

test('ignores quote marks around a word', () => {
  assert.deepEqual(words("say 'hello' and ‘goodbye’"), []);
});

test('checks hyphenated words part by part', () => {
  assert.deepEqual(words('a well-known name'), []);
  assert.deepEqual(checker.check('a well-knwon name'), [
    { word: 'knwon', start: 7, end: 12, kind: 'misspelled' },
  ]);
});

test('line and paragraph breaks separate words, including Photoshop ones', () => {
  // Photoshop text layers use \r between paragraphs and \u0003 for a line break.
  assert.deepEqual(words('hello\rworld\u0003again\nfine\r\ndone'), []);
  assert.deepEqual(checker.check('hello\u0003wrold'), [
    { word: 'wrold', start: 6, end: 11, kind: 'misspelled' },
  ]);
});

test('checks ALL-CAPS words', () => {
  assert.deepEqual(words('BIG SUMMER SALE'), []);
  assert.deepEqual(words('BIG SUMMR SALE'), ['SUMMR']);
});

test('keeps proper-noun capitals: lowercase names are typos', () => {
  assert.deepEqual(words('London'), []);
  assert.deepEqual(words('london'), ['london']);
});

test('skips URLs and email addresses', () => {
  assert.deepEqual(words('Visit https://exmple.com/shopp or www.exmple.com today'), []);
  assert.deepEqual(words('Mail jhon.doe@exmple.com now'), []);
  assert.deepEqual(words('see exmple.com, then wrold'), ['wrold']);
});

test('skips words with digits', () => {
  assert.deepEqual(words('Print on A4 for the 3rd time in 2026 with mp3s'), []);
  assert.deepEqual(words('code qwzx99 and qwzx'), ['qwzx']);
});

test('does not flag ignored or learned words, in any letter case', () => {
  const text = 'Qorvex ships Zorblax to QORVEX and qorvex';
  assert.deepEqual(words(text), ['Qorvex', 'Zorblax', 'QORVEX', 'qorvex']);
  assert.deepEqual(words(text, { ignored: ['zorblax'] }), ['Qorvex', 'QORVEX', 'qorvex']);
  assert.deepEqual(words(text, { learned: ['Qorvex'] }), ['Zorblax']);
  assert.deepEqual(words(text, { ignored: ['Zorblax'], learned: ['qorvex'] }), []);
});

test('learned words with curly apostrophes match straight ones', () => {
  assert.deepEqual(words("Zorb’s and Zorb's", { learned: ["zorb's"] }), []);
});
