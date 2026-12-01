# Decisions

Append-only, newest at the bottom.

## 0001: Specs and tickets live in docs/specs/
Work needs a tracker that travels with the repo. Specs and tickets are local markdown
in `docs/specs/` (see `docs/agents/issue-tracker.md`), not GitHub issues, so planning
stays versioned next to the code.

## 0002: Decision log replaces ADRs
Separate ADR files are heavier than this project needs. Decisions are appended here
instead of to `docs/adr/`.

## 0003: Fixing goes through Photoshop's built-in Check Spelling
Photoshop already has a spell-check dialog that replaces words safely, keeping
mixed styling. The panel only finds and shows typos and opens that dialog; it never
edits text itself, which removes the risk of wiping per-word styling.

## 0004: Underlines live in the panel, never in the document
Plugins can't draw on Photoshop's text or get word positions, and marker layers or
underline styling would leak into the PSD, undo history and exports. So the
squiggles are drawn in the panel's copy of each layer's text.

## 0005: UXP plugin with nspell and the Hunspell en_US dictionary
UXP is the current plugin system (Photoshop 22+, required for the store), and the
built-in check can't be queried for results, so the panel needs its own checker.
`nspell` (small, MIT) reads Hunspell dictionaries, the same family Photoshop uses,
so both should mostly agree.

## 0006: Install from a .ccx, not the UXP Developer Tool
The owner doesn't want to use the UXP Developer Tool. Every build, the spike
included, is packed into a `.ccx` by `tools/package.js` (no dependencies) and
installed by double-clicking it, which is also how other users will install it.

## 0007: A CEP panel installed by Install.bat (replaces the UXP part of 0005, and 0006)
The owner won't use the Creative Cloud app or the UXP Developer Tool, and UXP
plugins can only be installed through those. Their Diagram tool already runs a CEP
panel copied into place by `Install.bat`, so this tool does the same. CEP is retired
on a known timeline (`docs/DEADLINES.md`): fine for personal use now, but the public
release (M2) must be UXP. `nspell` and the Hunspell dictionary (0005) stay.

## 0008: Keep the UXP rebuild small
CEP is retired on a known timeline, so the code is shaped for a cheap UXP port. All
Photoshop access goes through one narrow adapter (list text layers, notify on edits
and document changes, select a layer, open Check Spelling, load and save word
lists); a UXP version replaces only that. The panel uses only HTML and CSS that UXP
also supports (e.g. squiggles as borders or backgrounds, not CEP-only CSS).
