Status: ready-for-agent
Blocked by: None

# 02: Checker finds misspelled words

- **Milestone:** M1 · **Goals:** G1 · **Spec:** 001

**What to build:** the checker core: given a text and the ignored and learned word
lists, it returns each misspelled word with its position, using the Hunspell
American English dictionary. Proven by automated tests.

- [ ] Misspelled words are returned with start and end offsets into the original text
- [ ] Contractions and possessives pass; curly apostrophes count as straight ones
- [ ] Hyphenated words are checked part by part
- [ ] Line and paragraph breaks (including Photoshop's) separate words
- [ ] ALL-CAPS words are checked
- [ ] URLs, email addresses and words with digits are skipped
- [ ] Ignored and learned words are not returned (case-insensitive)
- [ ] Runs in Node for tests and needs no Photoshop API

## Comments
