Status: done
Blocked by: None

# 02: Checker finds misspelled words

- **Milestone:** M1 · **Goals:** G1 · **Spec:** 001

**What to build:** the checker core: given a text and the ignored and learned word
lists, it returns each misspelled word with its position, using the Hunspell
American English dictionary. Proven by automated tests.

- [x] Misspelled words are returned with start and end offsets into the original text
- [x] Contractions and possessives pass; curly apostrophes count as straight ones
- [x] Hyphenated words are checked part by part
- [x] Line and paragraph breaks (including Photoshop's) separate words
- [x] ALL-CAPS words are checked
- [x] URLs, email addresses and words with digits are skipped
- [x] Ignored and learned words are not returned (case-insensitive)
- [x] Runs in Node for tests and needs no Photoshop API

## Comments
- Done. Ignored/learned words match case-insensitively; bare domains like
  `example.com/shop` are skipped like URLs. "ok" and "acme" are real dictionary
  entries ("OK", "acme"), worth knowing when writing tests.
