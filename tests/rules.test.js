const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createChecker } = require('../plugin/src/checker.js');

const dict = (ext) => fs.readFileSync(path.join(__dirname, '../plugin/dict/en_US.' + ext), 'utf8');
const checker = createChecker({ aff: dict('aff'), dic: dict('dic') });
const typos = (text) => checker.check(text).map(({ word, kind }) => `${kind}:${word}`);

test('flags a word repeated straight after itself, once, on the second word', () => {
  assert.deepEqual(checker.check('Open the the door'), [
    { word: 'the', start: 9, end: 12, kind: 'repeated' },
  ]);
  assert.deepEqual(typos('The the end'), ['repeated:the']);
});

test('does not flag repeats split by punctuation or a line or paragraph break', () => {
  assert.deepEqual(typos('no, no and sale\rsale and more\u0003more and so\nso'), []);
});

test('flags a lowercase word starting a sentence', () => {
  assert.deepEqual(checker.check('It works. then it stops'), [
    { word: 'then', start: 10, end: 14, kind: 'capitalization' },
  ]);
  assert.deepEqual(typos('Really? yes! sure'), ['capitalization:yes', 'capitalization:sure']);
  assert.deepEqual(typos('He said "Stop." then left'), ['capitalization:then']);
});

test('accepts capitals, abbreviations and ellipses before a lowercase word', () => {
  assert.deepEqual(typos('It works. Then it stops'), []);
  assert.deepEqual(typos('Bring tools, e.g. hammers, etc. and nails'), []);
  assert.deepEqual(typos('Meet Dr. smith at 5 p.m. today'), []);
  assert.deepEqual(typos('Wait... what? Wait… what'), []);
});

test('does not flag lowercase at the start of the text or of a new line', () => {
  assert.deepEqual(typos('sale today.\rnew stock.\u0003more soon'), []);
});

test('learned words are still checked for repeats and capitals', () => {
  const opts = { learned: ['qorvex'] };
  assert.deepEqual(checker.check('Buy Qorvex Qorvex now. qorvex', opts).map((t) => `${t.kind}:${t.word}`),
    ['repeated:Qorvex', 'capitalization:qorvex']);
});
