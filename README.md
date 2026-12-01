# Spell Check Tool for Photoshop

Photoshop has a spell checker (Edit → Check Spelling), but it only runs when you
start it, and it never marks mistakes while you work. A typo made by an accidental
edit goes unnoticed. The usual workaround is to write text in a word processor,
check it there and paste it in.

This tool is a Photoshop panel that underlines misspelled words, the way a word
processor does, and keeps checking every time a text layer is edited. Fixing goes
through Photoshop's own Check Spelling, which the panel opens with one click.
Words can be ignored for a document or learned for good.

Installs with a double-click on `Install.bat`: no Creative Cloud app needed.
American English first. Targets Photoshop 24 and newer on Windows 10 and 11.
Starts as a personal tool; the aim is a public release.

## Updating

Double-click **`Update.bat`**. It gets the newest version from GitHub into this
folder: with `git pull` if the folder is a git clone, otherwise by downloading the
ZIP (no git or GitHub account needed). Files you added are kept, and test logs in
`out` folders are never touched. If a panel is installed, it offers to reinstall it
(close Photoshop first), because the installed panel has its own copy.

## Development

The plugin lives in `plugin/` and has no build step. The checker core is tested in
Node 18+ (no install needed):

```
npm test
```

`spike/` is a throwaway test panel for ticket 01 (`Install.bat`, `RunLiveTest.jsx`);
see `spike/CHECKLIST.md`.
