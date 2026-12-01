Status: ready-for-agent
Blocked by: None

# 001: Spell check panel

- **Milestone:** M1 (Personal tool)
- **Goals:** G1, G2, G3

## Problem Statement

Photoshop's Edit → Check Spelling only runs when I start it and never marks
mistakes while I work. To be safe I write text in a word processor, check it there
and paste it in. If I later edit a text layer in Photoshop, even by accident, any
typo I make goes unnoticed until someone spots it in the finished design.

## Solution

A Photoshop panel that always shows which words are misspelled. It lists the text
of every text layer with red squiggles under wrong words, like a word processor,
and a count of typos. It re-checks a layer every time I finish editing it, so
accidental edits are caught. A "Check spelling" button opens Photoshop's own Check
Spelling dialog to fix them. I can tell the panel to ignore a word in this document
or learn it for good. The panel never changes my document.

## User Stories

1. As a designer, I want the panel to check every text layer when I open a document, so that I see existing typos straight away.
2. As a designer, I want misspelled words drawn with a red squiggle in the panel, so that I recognise them the way I do in a word processor.
3. As a designer, I want each layer's text shown under its layer name, so that I know where each typo is.
4. As a designer, I want a typo count ("3 typos in 2 layers"), so that I can tell at a glance whether the document is clean.
5. As a designer, I want a clear "No typos" state, so that I can trust the document is clean before exporting.
6. As a designer, I want a layer to be re-checked automatically when I finish editing it, so that accidental edits are caught without me remembering to check.
7. As a designer, I want the re-check to finish within about 2 seconds of committing the edit, so that the warning appears while I'm still looking.
8. As a designer, I want newly added text layers to be checked, so that new text is covered too.
9. As a designer, I want deleted text layers to drop out of the panel, so that the list stays true.
10. As a designer, I want renamed layers to show their new names, so that the list matches my Layers panel.
11. As a designer, I want the panel to follow the active document when I switch tabs, so that it always shows the document in front of me.
12. As a designer, I want hidden text layers checked too, so that text I'll show later isn't missed.
13. As a designer, I want text layers inside groups (and nested groups) checked, so that organising layers doesn't hide typos.
14. As a designer, I want to click an underlined word to select that layer in Photoshop, so that I can find it quickly.
15. As a designer, I want a "Check spelling" button that opens Photoshop's own Check Spelling dialog, so that I fix typos with Photoshop's safe replace, keeping my styling.
16. As a designer, I want the panel to re-check everything after that dialog closes, so that the squiggles reflect my fixes.
17. As a designer, I want to right-click an underlined word and choose Ignore, so that a deliberate odd word stops being flagged in this document.
18. As a designer, I want ignored words remembered for that document next time I open it, so that I don't ignore them again.
19. As a designer, I want to right-click an underlined word and choose Learn, so that names and brand words are accepted in every document.
20. As a designer, I want to see my learned words and remove one, so that a word I learned by mistake gets flagged again.
21. As a designer, I want words I added in Photoshop's own dialog to be learnable in the panel too, so that both agree (the panel can't read Photoshop's dictionary).
22. As a designer, I want ALL-CAPS headline words checked, so that typos in headlines are caught.
23. As a designer, I want repeated words ("the the") flagged, so that a classic slip is caught.
24. As a designer, I want a lowercase letter after a full stop flagged, so that a missing capital is caught.
25. As a designer, I want URLs, email addresses and words with digits skipped, so that the panel doesn't nag about things that aren't words.
26. As a designer, I want contractions and possessives ("don't", "designer's") accepted, so that normal English isn't flagged.
27. As a designer, I want curly apostrophes and quotes handled like straight ones, so that typographic text isn't flagged.
28. As a designer, I want hyphenated words checked part by part, so that "well-known" passes and "well-knwon" fails.
29. As a designer, I want line breaks and paragraph breaks in a layer handled correctly, so that words aren't glued together.
30. As a designer, I want the panel to never add layers, styling or metadata to my PSD, so that my files and exports stay untouched.
31. As a designer, I want the panel to never add steps to my undo history, so that undo works as before.
32. As a designer, I want the panel to stay responsive on documents with many text layers, so that it doesn't slow Photoshop down.
33. As a designer, I want the panel to work on Photoshop 24 and newer on Windows 10 and 11, so that it runs on my machine.
34. As a designer, I want the panel to show a calm message when no document is open, so that it doesn't look broken.

## Implementation Decisions

- **Plugin type:** a CEP panel (Adobe's older panel system), the same setup as the
  owner's Diagram tool. `Install.bat` copies it to `%APPDATA%\Adobe\CEP\extensions\`
  and allows unsigned panels for the current user; no Creative Cloud app, no UXP
  Developer Tool, no admin rights. `Update.bat` updates the folder from GitHub (git pull, or the public ZIP
  without git) and offers to reinstall installed panels.
  Minimum Photoshop 24. No build step; third-party code is vendored. CEP is being
  retired by Adobe (see `docs/DEADLINES.md`), so the checker core stays free of
  CEP code and only the adapter and panel would be rewritten for UXP.
- **Three modules:**
  - **Checker core:** pure JavaScript, no Photoshop, CEP or UXP APIs. Interface, roughly:
    `check(text, { ignored, learned }) → typos`, where each typo has the word, its
    start and end offsets in the text, and a kind: `misspelled`, `repeated` or
    `capitalization`. Owns tokenising (apostrophes, hyphens, line breaks, skipping
    URLs, emails and words with digits) and all the rules. Uses `nspell` with the
    Hunspell `en_US` dictionary.
  - **Photoshop adapter:** the only module that talks to Photoshop: ExtendScript
    (`.jsx`) run by the panel, plus Photoshop event notifications. Lists the text
    layers of the active document (recursing through groups, including hidden
    layers) with ids, names and text; reports document open/switch/close and text
    edits being committed (via Photoshop event notifications); selects a layer by
    id; opens the built-in Check Spelling and reports when it closes. Must never
    modify the document or add history states.
  - **Panel UI:** renders layer names, the text with squiggles under typo ranges,
    the typo count and the "No typos" / "No document" states; the "Check spelling"
    button; right-click menu with Ignore and Learn; a small learned-words list with
    remove.
- **Built for a UXP port (0008):** the adapter is one narrow interface: list text
  layers, notify on text edits and document open/switch/close, select a layer,
  open Check Spelling, load and save word lists. The panel and core never call
  Photoshop or CEP directly. The panel uses only HTML/CSS that UXP also supports.
- **Re-checking:** on document open or switch, check all layers. On a committed
  text edit, re-check only the changed layer. After the Check Spelling dialog
  closes, check all layers.
- **Storage:** learned words in a file in the user's app-data folder for the tool,
  shared by all documents. Ignored words per document in the same folder, keyed by the
  document's file path; unsaved documents keep them in memory for the session.
  Nothing is stored in the PSD.
- **Opening Check Spelling:** through Photoshop's menu command (with "Check All
  Layers"), which leaves the actual replacing to Photoshop.
- **Risk spike first:** before the full build, a minimal CEP panel installed by
  `Install.bat` (with a `RunLiveTest.jsx` that writes a log) confirms on the owner's PC
  that the panel installs and opens, and (a) a plugin can open Check Spelling and knows when it closes,
  (b) it gets notified when a text edit is committed, and (c) it can read the text
  of every text layer, including hidden and grouped ones. If any fails, stop and
  re-plan.

## Testing Decisions

- Good tests check behaviour through the public interface only: given a text and
  word lists, which typos come out, at which positions. No tests of internals.
- **Seam 1, checker core (automated):** Node tests run in the cloud session with
  the real dictionary. Catches tokenising and rule bugs (apostrophes, hyphens,
  caps, repeats, skipped URLs, ignore/learn). Misses anything about Photoshop.
- **Seam 2, Photoshop adapter and panel (manual):** a written checklist the owner
  runs in Photoshop on Windows, one step per user story that involves Photoshop.
  Catches API and event behaviour. Misses nothing automated tests could catch, but
  depends on the owner running it.
- No prior art: this is a new repository.

## Out of Scope

- Fixing text from the panel, and showing suggestions in the panel (backlog).
- Underlines on the canvas, marker layers or any change to the document.
- Grammar checking.
- Languages other than American English (backlog).
- Text inside smart objects (backlog).
- Mac support (backlog).
- The public release (M2). It must be a UXP plugin, because the Adobe Marketplace
  stops taking new CEP plugins for Photoshop in March 2027 (see `docs/DEADLINES.md`).
- Reading or syncing Photoshop's own user dictionary (not available to plugins).

## Further Notes

- Photoshop's dialog and the panel use different copies of Hunspell dictionaries,
  so they can disagree on rare words; Learn in the panel resolves that.
- The spike's result decides the details of the adapter; if Photoshop doesn't
  report text-edit commits, a fallback (re-check on layer selection change) will be
  proposed rather than polling.

## Comments
