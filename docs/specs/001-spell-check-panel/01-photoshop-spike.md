Status: in-progress
Blocked by: None

# 01: Photoshop spike

- **Milestone:** M1 · **Goals:** G1, G2, G3 · **Spec:** 001

**What to build:** a tiny throwaway test CEP panel the owner installs with
`Install.bat`, plus a checklist. It answers three questions the cloud session can't: can a plugin open
Photoshop's Check Spelling and know when it closes; does Photoshop tell a plugin
when a text edit is committed (and with which event); can a plugin read the text of
every text layer, including hidden and grouped ones, without touching the document.

- [ ] Test panel installs with `Install.bat` (no Creative Cloud, no admin) and opens in Photoshop 24+ on Windows
- [ ] `RunLiveTest.jsx` writes a log the owner sends back
- [ ] Check Spelling opens from the plugin; the plugin knows when it closes
- [ ] The event fired on committing a text edit is identified (or its absence noted)
- [ ] Text of all text layers is read, including hidden and grouped ones
- [ ] Reading adds no history state and doesn't mark the document as changed
- [ ] Results recorded under Comments; spec adjusted if anything failed

## Comments
- 2026-12-01: `app.runMenuItem(stringIDToTypeID('checkSpelling'))` fails on the
  owner's PC with "The object "<unknown> menu item" is not currently available".
  Switched the spike to the Action Manager event `spellCheck` (with and without
  `checkAll`), as recorded with ScriptingListener in an Adobe community thread.
- 2026-12-01, correction: the owner's live log (Photoshop 25.5, Windows) shows
  `app.runMenuItem(stringIDToTypeID('checkSpelling'))` DOES open Check Spelling and
  waits until it is closed (133 s); Cancel throws "User cancelled the operation".
  The error box came from `executeAction` with `checkSpelling`. The `spellCheck`
  switch was a mistake; the spike is back on `runMenuItem`. Test A (reading layers)
  passed in full: 4/4 layers incl. hidden and nested, line break kept, 29 ms, no
  history state, saved state unchanged.
- 2026-12-01, owner's second live log (in-between version, before spike-4):
  `executeAction(spellCheck)` without options opened the dialog and returned
  normally after 27 s (closed with Done: no exception). With `checkAll` it ended
  after 5 s with "User cancelled" (dialog or error box: asked the owner). Spike-4
  keeps `runMenuItem(checkSpelling)`, proven in the first log.
- 2026-12-01, spike-4 log: first `runMenuItem(checkSpelling)` opened the dialog
  (29 s; Done also throws "User cancelled", so Done and Cancel look the same);
  the second call, made right after the first dialog closed, was refused with the
  "<unknown> menu item is not currently available" box (0.7 s). All failures so far
  came right after another dialog closed. Spike-5 calls it once, after a short
  pause; the panel test clicks it 3 times with pauses to check the real case.
- 2026-12-01, spike-5 log: Check Spelling refused again on the first call (owner
  saw the error box, 2.6 s), so the timing theory was wrong and the earlier
  "worked" readings are doubtful. Stopped guessing command names: added
  `FindCheckSpelling.psjs`, a read-only UXP script that scans menu command titles
  for "spell" and reports the ID and enabled state. Asked the owner whether the
  dialog ever appeared and whether Edit > Check Spelling works by hand.
