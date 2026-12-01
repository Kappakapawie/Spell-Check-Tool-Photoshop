# Spike checklist (ticket 01)

Throwaway test plugin. It only answers three questions; it will be deleted once
the answers are in. It doesn't change your document (only test C opens a dialog).

## 0. Install

1. Get `dist\spellcheck-spike.ccx` from the repo download (or the copy sent in chat).
2. Close Photoshop, then double-click `spellcheck-spike.ccx`. The Creative Cloud
   app opens and asks to install it; it warns that the plugin is not from the
   Adobe Marketplace. Accept, and install it for Photoshop.
3. Start Photoshop: **Plugins → Spell Check Spike** opens the panel.

To remove it later: Creative Cloud app → **Stock & Marketplace** (or **Plugins**)
→ **Manage plugins** → Spell Check Spike → Uninstall.

If the double-click doesn't install it, tell me the exact message.

## 1. Test document

New document with three text layers:

- `Helo wrold` (visible)
- `Secrit text` (hide it with the eye icon)
- `Grouped txet` inside a group, and that group inside another group

Save it once as a PSD.

## 2. Test A: read layers

Click **Read layers**.

- Expect: 3 layers listed, each with its text twice (DOM and batchPlay).
- Expect: the last line says history states and `saved` did not change.
- Check: the Photoshop title bar has no `*` (document not marked as changed).

## 3. Test B: events

Click **Start listening**, then do each of these and wait a second between them:

1. Double-click the `Helo wrold` layer's text, add a letter, commit (click the ✓
   in the options bar, or Ctrl+Enter).
2. Edit it again but commit by clicking another layer in the Layers panel.
3. Add a new text layer with any text and commit.
4. Rename a layer (double-click its name).
5. Delete a layer.
6. Ctrl+Z, then Ctrl+Shift+Z.
7. Switch to another open document tab and back.

Then click **Listen to ALL events** and repeat step 1 only.

## 4. Test C: Check Spelling

1. Click **Find menu command**. It scans for a while (progress every 5000);
   wait for "scan done".
2. Click **Open via menu command**. Does Photoshop's Check Spelling dialog open?
   Look at the log right away: did "returned" appear immediately, or only after you
   close the dialog? Close the dialog (Done/Cancel).
3. Click **Open via batchPlay**. Same questions.

## 5. Send results

Click **Copy log** and paste it into the chat. Also tell me:

- the Photoshop version (Help → About Photoshop) and Windows 10 or 11
- whether the title bar got a `*` at any point during test A
- for test C: whether each way opened the dialog, and whether "Check All Layers"
  was ticked in it
