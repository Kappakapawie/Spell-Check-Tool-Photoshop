# Design

A CEP panel for Photoshop 24+ on Windows, installed by `Install.bat` (no Creative
Cloud app, no UXP Developer Tool), built the same way as the owner's Diagram tool.

- **Checker core** (plain JavaScript, no Photoshop, CEP or UXP code): takes a text
  and the ignored/learned word lists, returns the typos with their positions and
  kind (misspelled, repeated, capitalization). Uses `nspell` with the Hunspell
  American English dictionary. Runs inside the panel.
- **Photoshop adapter**: ExtendScript (`.jsx`) that the panel runs, plus Photoshop
  event notifications. Reads the text of every text layer, reports documents
  opening and text edits being committed, selects layers, and opens the built-in
  Edit → Check Spelling.
- **Panel**: shows each text layer's text with red squiggles under typos and a
  typo count. Right-clicking a squiggle offers Ignore (this document) and Learn
  (all documents). A "Check spelling" button opens Photoshop's dialog; the panel
  re-checks when it closes.
- **Install/Update**: `Install.bat` copies the panel into
  `%APPDATA%\Adobe\CEP\extensions\` and allows unsigned panels for the current
  user; `Update.bat` updates the folder from GitHub (git pull in a clone,
  otherwise the public ZIP) and offers to reinstall installed panels. `RunLiveTest.jsx` runs
  checks inside Photoshop and writes a log the owner sends back.

The panel never changes the document: no marker layers, no styling, no metadata.
Underlines exist only in the panel, because Photoshop gives plugins no way to draw
on text or locate words on the canvas. Fixing is left to Photoshop's own dialog.

CEP is being retired by Adobe (`docs/DEADLINES.md`). The checker core has no CEP
code, so a UXP version only needs a new adapter and small panel changes (0008: one narrow
adapter interface, and only HTML/CSS that UXP also supports).
