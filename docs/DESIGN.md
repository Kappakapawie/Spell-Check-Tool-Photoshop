# Design

A UXP panel plugin for Photoshop 24+.

- **Checker core** (plain JavaScript, no Photoshop code): takes a text and the
  ignored/learned word lists, returns the typos with their positions. Uses `nspell`
  with the Hunspell American English dictionary.
- **Photoshop adapter**: reads the text of every text layer, listens for documents
  opening and text edits being committed, selects layers, and opens the built-in
  Edit → Check Spelling.
- **Panel**: shows each text layer's text with red squiggles under typos and a
  typo count. Right-clicking a squiggle offers Ignore (this document) and Learn
  (all documents). A "Check spelling" button opens Photoshop's dialog; the panel
  re-checks when it closes.

The panel never changes the document: no marker layers, no styling, no metadata.
Underlines exist only in the panel, because Photoshop gives plugins no way to draw
on text or locate words on the canvas. Fixing is left to Photoshop's own dialog.
