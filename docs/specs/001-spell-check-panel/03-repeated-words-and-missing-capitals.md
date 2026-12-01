Status: ready-for-agent
Blocked by: 02

# 03: Repeated words and missing capitals

- **Milestone:** M1 · **Goals:** G1 · **Spec:** 001

**What to build:** the checker also flags a word repeated straight after itself
("the the") and a lowercase letter starting a sentence after a full stop, question
mark or exclamation mark.

- [ ] "the the" is flagged once, on the second word, as `repeated`
- [ ] A lowercase word after ". ", "? " or "! " is flagged as `capitalization`
- [ ] Abbreviations like "e.g." and "etc." don't trigger a capitalization typo
- [ ] Repeats across a paragraph break are not flagged

## Comments
