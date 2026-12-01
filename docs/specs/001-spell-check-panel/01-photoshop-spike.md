Status: in-progress
Blocked by: None

# 01: Photoshop spike

- **Milestone:** M1 · **Goals:** G1, G2, G3 · **Spec:** 001

**What to build:** a tiny throwaway test plugin the owner loads on their PC with a
checklist. It answers three questions the cloud session can't: can a plugin open
Photoshop's Check Spelling and know when it closes; does Photoshop tell a plugin
when a text edit is committed (and with which event); can a plugin read the text of
every text layer, including hidden and grouped ones, without touching the document.

- [ ] Test plugin installs from a double-clicked `.ccx` and opens in Photoshop 24+ on Windows
- [ ] Check Spelling opens from the plugin; the plugin knows when it closes
- [ ] The event fired on committing a text edit is identified (or its absence noted)
- [ ] Text of all text layers is read, including hidden and grouped ones
- [ ] Reading adds no history state and doesn't mark the document as changed
- [ ] Results recorded under Comments; spec adjusted if anything failed

## Comments
