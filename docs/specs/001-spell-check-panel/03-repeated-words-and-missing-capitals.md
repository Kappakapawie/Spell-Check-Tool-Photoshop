Status: done
Blocked by: 02

# 03: Repeated words and missing capitals

- **Milestone:** M1 · **Goals:** G1 · **Spec:** 001

**What to build:** the checker also flags a word repeated straight after itself
("the the") and a lowercase letter starting a sentence after a full stop, question
mark or exclamation mark.

- [x] "the the" is flagged once, on the second word, as `repeated`
- [x] A lowercase word after ". ", "? " or "! " is flagged as `capitalization`
- [x] Abbreviations like "e.g." and "etc." don't trigger a capitalization typo
- [x] Repeats across a paragraph break are not flagged

## Comments
- Done. Also not flagged: lowercase after an ellipsis, or at the start of a new
  line or paragraph. Learned/ignored words are exempt from the spelling rule only,
  so "Qorvex Qorvex" is still a repeat.
