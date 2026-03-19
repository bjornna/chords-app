# Copilot Instructions

## What This App Does

A chord sheet editor and converter. Users paste or open chord sheets, select an input parser (Chords over Words, Ultimate Guitar, or ChordPro), and view the result in multiple output formats (ChordPro, HTML, plain text). File I/O uses the browser's [File System Access API](https://developer.mozilla.org/en-US/docs/Web/API/File_System_Access_API).

## Commands

```bash
pnpm install      # Install dependencies
pnpm dev          # Start Vite dev server (HMR)
pnpm build        # Production build
pnpm preview      # Preview production build
pnpm lint         # ESLint
```

No test suite exists yet.

## Architecture

**Stack:** React 19, Vite 7, plain CSS — no TypeScript, no routing, no external state manager.

**Core library:** [`chordsheetjs`](https://github.com/martijnversluis/ChordSheetJS) handles all parsing and formatting. The app is primarily a UI shell around it.

**Single component:** All logic lives in `src/App.jsx`. There are no child components — the entire UI (header, editor panel, preview panel) is rendered from one function component.

**Key state:**
- `source` — raw text in the textarea
- `parser` — selected input format id
- `format` — selected output format id
- `fileHandle` — File System Access API handle (null when no file is open)
- `dirty` — unsaved-changes flag

**Conversion pipeline** (inside `useMemo`):
1. Look up the `Parser` constructor from the `PARSERS` config array by `parser` id
2. Call `new Parser().parse(source)` → `Song` object
3. Format with the appropriate `chordsheetjs` formatter based on `format` id
4. Return the formatted string (or an error message on parse failure)

## Key Conventions

**Config arrays drive the UI.** Parsers and output formats are declared as arrays of `{ id, label, Parser/... }` objects at the top of `App.jsx`. Adding a new parser or format means adding an entry to the array — the tab buttons and conversion logic pick it up automatically.

**`useMemo` for parsing, `useCallback` for handlers.** The expensive parse+format step is memoized on `[source, parser, format]`. Event handlers use `useCallback` to avoid unnecessary re-renders.

**Error handling in convert:** Wrap parser calls in try/catch and return `"Parse error: ${e.message}"` as the output string so the preview panel shows the error inline rather than crashing.

**File API abort is silently ignored:** When the user cancels a file picker dialog, the browser throws `AbortError` — this is caught and not surfaced to the user.

**PDF export uses parsed text output:** The PDF action reparses current source with the selected parser, formats with `TextFormatter`, and writes wrapped monospaced lines via `jsPDF` to keep alignment predictable.

**CSS classes for ChordSheetJS HTML output** are emitted by `HtmlDivFormatter` and styled in `App.css` under selectors like `.chord`, `.lyrics`, `.paragraph.verse`, `.paragraph.chorus`, etc. Any HTML output styling changes belong there.

**Naming:**
- Constants → `UPPER_SNAKE_CASE` (e.g., `PARSERS`, `FORMATS`, `EXAMPLE`)
- Handlers → `handleXxx` or verb phrases (`openFile`, `saveFile`, `printSheet`)
- CSS classes → kebab-case matching the HTML structure
