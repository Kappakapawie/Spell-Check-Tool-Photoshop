// Checker core: finds typos in a text. Pure JavaScript, no Photoshop APIs, so it
// runs in UXP and in Node tests alike.
const nspell = require('../vendor/nspell/index.js');

// A chunk is a run of non-space text. Photoshop uses \u0003 for a line break.
const CHUNK = /[^\s\u0003]+/g;
// A token is letters/digits, with apostrophes allowed inside (don't, designer's).
// Hyphens and other punctuation split tokens, so hyphenated words are checked per part.
const TOKEN = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
const HAS_DIGIT = /\p{N}/u;
// Only spaces or tabs between two words: no punctuation, no line or paragraph break.
const SAME_LINE_SPACE = /^[ \t\u00a0]+$/;
// A sentence end, then spaces on the same line: ". ", "? ", "! ", '." ' etc.
const SENTENCE_END = /^[^\s\p{L}\p{N}]*[.?!]['"’”)\]]*[ \t\u00a0]+$/u;
const ELLIPSIS = /\.\.|…/;
const STARTS_LOWER = /^\p{Ll}/u;
// Words ending in a full stop that don't end a sentence.
const ABBREVIATIONS = new Set(['e.g.', 'i.e.', 'etc.', 'vs.', 'cf.', 'approx.', 'incl.', 'no.', 'nos.',
  'fig.', 'vol.', 'mr.', 'mrs.', 'ms.', 'dr.', 'prof.', 'st.', 'jr.', 'sr.', 'inc.', 'ltd.', 'co.']);
const INITIALISM = /^(?:\p{L}\.){2,}$/u; // U.S., p.m.

function isAbbreviation(chunk) {
  const core = chunk.toLowerCase().replace(/^[^\p{L}]+/u, '');
  return ABBREVIATIONS.has(core) || INITIALISM.test(core);
}

function startsSentence(prev, gap) {
  return SENTENCE_END.test(gap) && !ELLIPSIS.test(gap) && !isAbbreviation(prev.chunk);
}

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
  // start/end are offsets into the original text; kind is 'misspelled', 'repeated' or 'capitalization'.
  function check(text, { ignored = [], learned = [] } = {}) {
    const accepted = new Set([...ignored, ...learned].map(normalize));

    // One typo per word at most; a misspelling wins over the other kinds.
    function typoKind(word, prev, gap) {
      if (!accepted.has(normalize(word)) && !spell.correct(word.replace(/’/g, "'"))) return 'misspelled';
      if (prev && SAME_LINE_SPACE.test(gap) && normalize(prev.word) === normalize(word)) return 'repeated';
      if (prev && STARTS_LOWER.test(word) && startsSentence(prev, gap)) return 'capitalization';
      return null;
    }

    const typos = [];
    let prev = null; // the previous token: { word, end, chunk }
    for (const chunk of text.matchAll(CHUNK)) {
      if (isUrlLike(chunk[0])) { prev = null; continue; }
      for (const m of chunk[0].matchAll(TOKEN)) {
        const word = m[0];
        const start = chunk.index + m.index;
        const end = start + word.length;
        const kind = HAS_DIGIT.test(word) ? null : typoKind(word, prev, text.slice(prev ? prev.end : 0, start));
        prev = { word, end, chunk: chunk[0] };
        if (kind) typos.push({ word, start, end, kind });
      }
    }
    return typos;
  }

  return { check };
}

module.exports = { createChecker };
