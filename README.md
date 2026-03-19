# Chords App

A React + Vite chord sheet editor and converter built on [`chordsheetjs`](https://github.com/martijnversluis/ChordSheetJS).

**Live app:** https://chords-app-xi.vercel.app

## Features

### Input parsers
- **Chords over Words** — plain-text chord sheets with chords written above lyrics
- **Ultimate Guitar** — tab/chord sheets in UG format
- **ChordPro** — structured `.cho` / `.chopro` format with inline chord tags

### Output formats
- **HTML** — styled, colour-coded chord sheet rendered in the browser
- **ChordPro** — convert any input to standard ChordPro notation
- **Plain text** — clean monospaced text output

### File handling
- Open and save `.txt`, `.cho`, `.chopro`, `.crd` files directly in the browser using the [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_Access_API) (no server upload required)
- Unsaved-changes indicator so you never lose edits

### Export
- Export to **PDF** (monospaced, print-ready)
- Export to **Word (.docx)**
- **Print** directly from the browser

## Package manager

This repository uses **pnpm**. Use `pnpm-lock.yaml` as the source of truth.

## Commands

```bash
pnpm install
pnpm dev
pnpm lint
pnpm build
pnpm preview
```
