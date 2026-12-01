# Spike checklist (ticket 01)

A throwaway test panel. It answers three questions and is deleted afterwards. No
Creative Cloud app, no UXP Developer Tool, no admin rights. It never changes your
documents; the live test makes its own test document and closes it unsaved.

## 1. Get the files

Your copy in `C:\Claude\Spell-Check-Tool-Photoshop` is older and has no updater yet,
so download the newest version once more by hand and unzip it over that folder.
From then on, double-click `Update.bat` in the folder to update.

## 2. Install

1. Close Photoshop.
2. Double-click `spike\Install.bat`. It copies the panel to
   `%APPDATA%\Adobe\CEP\extensions\SpellCheckSpike` and allows unsigned panels for
   your user (the same setting the Diagram tool uses).
3. Start Photoshop.

## 3. Live test (automatic)

1. **File → Scripts → Browse…**, pick `spike\RunLiveTest.jsx`.
2. It builds a test document, reads it, and asks whether to open Check Spelling.
   Say **Yes**. Check Spelling opens once; close it with Done or Cancel without
   changing any words. If an error box appears instead, click OK; the log records it.
3. At the end it tells you where the log is: `spike\out\live-log.txt`.
   Send me that file.

## 3b. Find the Check Spelling command (read-only)

1. Open any document that has a text layer.
2. **File → Scripts → Browse…**, pick `spike\FindCheckSpelling.psjs`. If the file
   picker hides it, set the file type to "All files" or type the name.
3. It reads menu command names only (runs nothing) and takes up to a minute. When
   it shows a message, send me that text or a screenshot.

## 4. Panel test (by hand)

Open **Window → Extensions (Legacy) → Spell Check Spike**. If it isn't listed,
tell me; that alone is a key result.

Make a document with a few text layers (one hidden, one inside a group).

1. **Read layers**: all text layers listed with their text?
2. **Start listening**, then do each of these, waiting a second between them:
   1. Edit a text layer and commit with the ✓ in the options bar (or Ctrl+Enter).
   2. Edit it again but commit by clicking another layer in the Layers panel.
   3. Add a new text layer and commit.
   4. Rename a layer.
   5. Delete a layer.
   6. Ctrl+Z, then Ctrl+Shift+Z.
   7. Save the document (Ctrl+S).
   8. Switch to another open document tab and back.
3. **Open Check Spelling**: click it, close the dialog, wait a few seconds, and
   click it again; do that 3 times. Did the dialog open every time, or did the
   "<unknown> menu item" error box appear? Was "Check All Layers" ticked?
4. **Save log**: it saves to `Documents\SpellCheckSpike\panel-log.txt`. Send me
   that file.

Also tell me your Photoshop version (Help → About Photoshop) and Windows 10 or 11.

## Afterwards

`spike\Uninstall.bat` (Photoshop closed) removes the panel. It leaves the
unsigned-panels setting on, because the Diagram tool needs it.
