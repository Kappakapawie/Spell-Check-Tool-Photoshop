// Checker core: finds typos in a text. Pure JavaScript, no Photoshop APIs, so it
// runs in UXP and in Node tests alike.
const nspell = require('../vendor/nspell/index.js');

// A chunk is a run of non-space text. Photoshop uses \u0003 for a line break.
const CHUNK = /[^\s\u0003]+/g;
// A token is letters/digits, with apostrophes allowed inside (don't, designer's).
// Hyphens and other punctuation split tokens, so hyphenated words are checked per part.
const TOKEN = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
const HAS_DIGIT = /\p{N}/u;

// Chunks that aren't words: URLs, email addresses and bare domains (example.com/shop).
const TRIM = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}/]+$/gu;
const URL_LIKE = [
  /^(?:[a-z][a-z0-9+.-]*:\/\/|www\.)/i,
  /^[^@]+@[^@]+\.[^@]+$/,
  /^[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.[a-z]{2,}(?:\/.*)?$/u,
];

function isUrlLike(chunk) {
  const core = chunk.replace(TRIM, '');
  return URL_LIKE.some((re) => re.test(core));
}

// Ignored and learned words match in any letter case and with either apostrophe.
const normalize = (word) => word.replace(/’/g, "'").toLowerCase();

function createChecker({ aff, dic }) {
  const spell = nspell(aff, dic);

  // check(text, { ignored, learned }) -> [{ word, start, end, kind }]
  // start/end are offsets into the original text; kind is 'misspelled'.
  function check(text, { ignored = [], learned = [] } = {}) {
    const accepted = new Set([...ignored, ...learned].map(normalize));
    const typos = [];
    for (const chunk of text.matchAll(CHUNK)) {
      if (isUrlLike(chunk[0])) continue;
      for (const m of chunk[0].matchAll(TOKEN)) {
        const word = m[0];
        if (HAS_DIGIT.test(word) || accepted.has(normalize(word))) continue;
        if (!spell.correct(word.replace(/’/g, "'"))) {
          const start = chunk.index + m.index;
          typos.push({ word, start, end: start + word.length, kind: 'misspelled' });
        }
      }
    }
    return typos;
  }

  return { check };
}

module.exports = { createChecker };
