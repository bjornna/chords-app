import { useState, useMemo, useCallback } from 'react'
import {
  ChordsOverWordsParser,
  UltimateGuitarParser,
  ChordProParser,
  ChordProFormatter,
  HtmlDivFormatter,
  TextFormatter,
} from 'chordsheetjs'
import { jsPDF } from 'jspdf'
import { Document, Packer, Paragraph, TextRun } from 'docx'
import { saveAs } from 'file-saver'
import './App.css'

const EXAMPLE = `{title: Venter på sommeren}

{start_of_verse: Intro}
[C][Dm][F][G7]
[C][Dm][F][G7]
{end_of_verse}

{start_of_verse: Vers}
[C]Vinteren er så kjip. [G]Det er kaldt, og det er mørkt.
[Am]Det er glatt, og jeg er bløt. [F]Jeg er trøtt, og det er dødt.
[C]Nå er februar her, og [Dm]dagene blir lengre.
[F]Sola kommer frem. [G7]Jeg kjenner jeg blir glad.
{end_of_verse}

{start_of_chorus: Refreng}
Snart er det [C]sol ute. [Dm]Varmt i vannet
[F]Jeg skal tæne hele dagen - [G]på stranda til Fru Hagen
[Am]Olje på kroppen. [C]UV over 10
[G7]Jeg kjenner at det brenner. [G7]Det er no' som kroppen [C]trenger.
{end_of_chorus}

{start_of_verse: Vers}
[C]Snart kommer påsken og [G]17.mai. 
[Am]Vi skal lese til eksamen. [F]Bare stress og masse mas. 
[C]Det kommer bedre tider. [Dm]Tider med stas.
[F]Det er varmere i været. [G7]Det er noe bra i gjære.
{end_of_verse}

{start_of_chorus: Refreng}
Snart er det [C]sol ute. [Dm]Varmt i vannet
[F]Jeg skal tane hele dagen - [G]på stranda til Fru Hagen
[Am]Olje på kroppen. [C]UV over 10
[G7]Jeg kjenner at det brenner. [G7]Det er no' som kroppen [C]trenger.
{end_of_chorus}

{start_of_verse: Bridge}
[C]Jeg teller dager. [Dm]Vil bare slippe fri.
[F]Ingen lekser, ingen klokker. [G7]Bare sommer, sol og vi.
{end_of_verse}

{start_of_verse: Vers}
[C]Juni du er her, [G]med deilig lukt av sommer. 
[Am]Kveldene er lange og [F]natta er så kort. 
[C]Vi henger nedpå hjørnet. [Dm]Til veldig sent på kvelden. 
[F]Varmen trenger på. [G7]Nå er det like før. 
{end_of_verse}

{start_of_chorus: Refreng}
Nå er det [C]sol ute. [Dm]Varmt i vannet
[F]Jeg tanner hele dagen - [G]på stranda til Fru Hagen
[Am]Olje på kroppen. [C]UV over 10
[G7]Jeg kjenner at det brenner. [G7]Det er no' som kroppen [C]trenger.
{end_of_chorus}

{start_of_chorus: Refreng}
Nå er det [C]sol ute. [Dm]Varmt i vannet
[F]Jeg tanner hele dagen - [G]på stranda til Fru Hagen
[Am]Olje på kroppen. [C]UV over 10
[G7]Jeg kjenner at det brenner. [G7]Det er no' som kroppen [C]trenger.
{end_of_chorus}

{start_of_verse: Outro}
[Am]Sola skinner. [C]Bølger slår mot land.
[G7]Vi ligger på stranda. [G7]Og sommeren er i [C]gang.
{end_of_verse}


`

const PARSERS = [
  { id: 'chords-over-words', label: 'Chords over words', Parser: ChordsOverWordsParser },
  { id: 'ultimate-guitar',   label: 'Ultimate Guitar',   Parser: UltimateGuitarParser },
  { id: 'chordpro',          label: 'ChordPro',          Parser: ChordProParser },
]

const FORMATS = [
  { id: 'chordpro', label: 'ChordPro' },
  { id: 'html', label: 'HTML' },
  { id: 'text', label: 'Plain text' },
]

function parseSong(source, parserId) {
  const parserConfig = PARSERS.find((p) => p.id === parserId)
  if (!parserConfig) throw new Error(`Unknown parser: ${parserId}`)
  return new parserConfig.Parser().parse(source)
}

function isChordLine(line) {
  const trimmed = line.trim()
  if (!trimmed) return false
  const tokens = trimmed.split(/\s+/)
  const chordToken = /^[A-G](?:#|b)?(?:m|maj|min|sus|dim|aug|add)?[0-9]*(?:[#b][0-9]+)?(?:\([^)]*\))?(?:\/[A-G](?:#|b)?)?$/i
  return tokens.length > 0 && tokens.every((token) => chordToken.test(token))
}

function convert(source, parserId, format) {
  try {
    const song = parseSong(source, parserId)
    if (format === 'chordpro') {
      return new ChordProFormatter().format(song)
    }
    if (format === 'html') {
      return new HtmlDivFormatter().format(song)
    }
    return new TextFormatter().format(song)
  } catch (e) {
    return `Parse error: ${e.message}`
  }
}

export default function App() {
  const [source, setSource] = useState(EXAMPLE)
  const [parser, setParser] = useState('chordpro')  
  const [format, setFormat] = useState('html')
  const [editorOpen, setEditorOpen] = useState(true)
  const [fileHandle, setFileHandle] = useState(null)
  const [dirty, setDirty] = useState(false)

  const output = useMemo(() => convert(source, parser, format), [source, parser, format])

  const handleSourceChange = useCallback((e) => {
    setSource(e.target.value)
    setDirty(true)
  }, [])

  const openFile = useCallback(async () => {
    try {
      const [handle] = await window.showOpenFilePicker({
        types: [{ description: 'Tekst/ChordPro', accept: { 'text/plain': ['.txt', '.cho', '.chopro', '.crd'] } }],
        multiple: false,
      })
      const file = await handle.getFile()
      const text = await file.text()
      setFileHandle(handle)
      setSource(text)
      setDirty(false)
    } catch (e) {
      if (e.name !== 'AbortError') console.error(e)
    }
  }, [])

  const saveFile = useCallback(async () => {
    try {
      let handle = fileHandle
      if (!handle) {
        handle = await window.showSaveFilePicker({
          types: [{ description: 'Tekst/ChordPro', accept: { 'text/plain': ['.txt', '.cho', '.chopro', '.crd'] } }],
        })
        setFileHandle(handle)
      }
      const writable = await handle.createWritable()
      await writable.write(source)
      await writable.close()
      setDirty(false)
    } catch (e) {
      if (e.name !== 'AbortError') console.error(e)
    }
  }, [fileHandle, source])

  const exportPdf = useCallback(() => {
    try {
      const song = parseSong(source, parser)
      const textOutput = new TextFormatter().format(song)
      const doc = new jsPDF({ unit: 'pt', format: 'a4' })
      const margin = 40
      const pageWidth = doc.internal.pageSize.getWidth()
      const pageHeight = doc.internal.pageSize.getHeight()
      const maxWidth = pageWidth - margin * 2
      const lineHeight = 14

      doc.setFont('courier', 'normal')
      doc.setFontSize(11)

      const charWidth = doc.getTextWidth('M')
      const maxChars = Math.max(20, Math.floor(maxWidth / charWidth))

      let y = margin
      for (const originalLine of textOutput.split('\n')) {
        const line = originalLine.length ? originalLine : ' '
        const lineColor = isChordLine(originalLine) ? [179, 38, 58] : [17, 17, 17]
        for (let i = 0; i < line.length; i += maxChars) {
          if (y > pageHeight - margin) {
            doc.addPage()
            y = margin
          }
          const segment = line.slice(i, i + maxChars)
          doc.setTextColor(lineColor[0], lineColor[1], lineColor[2])
          doc.text(segment, margin, y)
          y += lineHeight
        }
      }

      const baseName = fileHandle?.name?.replace(/\.[^/.]+$/, '') ?? 'chords'
      doc.save(`${baseName}.pdf`)
    } catch (e) {
      window.alert(`Could not export PDF: ${e.message}`)
    }
  }, [fileHandle, parser, source])

  const exportDocx = useCallback(async () => {
    try {
      const song = parseSong(source, parser)
      const textOutput = new TextFormatter().format(song)

      const lines = textOutput.split('\n')
      const paragraphs = []
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i]
        const chord = isChordLine(line)
        if (i > 0 && line.trim() !== '' && lines[i - 1].trim() === '') {
          paragraphs.push(new Paragraph({ children: [] }))
        }
        paragraphs.push(new Paragraph({
          children: [
            new TextRun({
              text: line || ' ',
              font: 'Courier New',
              size: 22,
              bold: chord,
              color: chord ? 'B3263A' : '111111',
            }),
          ],
        }))
      }

      const doc = new Document({
        sections: [{ children: paragraphs }],
      })

      const blob = await Packer.toBlob(doc)
      const baseName = fileHandle?.name?.replace(/\.[^/.]+$/, '') ?? 'chords'
      saveAs(blob, `${baseName}.docx`)
    } catch (e) {
      window.alert(`Could not export Word: ${e.message}`)
    }
  }, [fileHandle, parser, source])

  return (
    <div className="app">
      <header className="app-header">
        <h1>Akkord-editor</h1>
        <div className="file-controls">
          <button className="tab" onClick={openFile} title="Åpne fil">📂 Åpne</button>
          <button className="tab" onClick={saveFile} title={fileHandle ? 'Lagre' : 'Lagre som…'}>
            💾 {fileHandle ? 'Lagre' : 'Lagre som…'}
          </button>
          {fileHandle && (
            <span className="filename">
              {fileHandle.name}{dirty ? ' •' : ''}
            </span>
          )}
        </div>
        <div className="format-tabs">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              className={`tab${format === f.id ? ' active' : ''}`}
              onClick={() => setFormat(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      <main className={`panels${editorOpen ? '' : ' panels--collapsed'}`}>
        <section className={`panel${editorOpen ? '' : ' panel--hidden'}`}>
          <h2>
            Kilde
            <button
              className="tab tab--sm collapse-btn"
              onClick={() => setEditorOpen(false)}
              title="Skjul editor"
            >
              ✕
            </button>
            <span className="parser-select">
              {PARSERS.map((p) => (
                <button
                  key={p.id}
                  className={`tab tab--sm${parser === p.id ? ' active' : ''}`}
                  onClick={() => setParser(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </span>
          </h2>
          <textarea
            className="editor"
            value={source}
            onChange={handleSourceChange}
            spellCheck={false}
          />
        </section>

        <section className="panel">
          <h2>
            Forhåndsvisning
            <span className="preview-actions">
              {!editorOpen && (
                <button
                  className="tab tab--sm"
                  onClick={() => setEditorOpen(true)}
                  title="Vis editor"
                >
                  ✎ Rediger
                </button>
              )}
              <button
                className="tab tab--sm"
                onClick={exportPdf}
                title="Eksporter til PDF"
              >
                ⬇ PDF
              </button>
              <button
                className="tab tab--sm"
                onClick={exportDocx}
                title="Eksporter til Word"
              >
                ⬇ Word
              </button>
              <button
                className="tab tab--sm"
                onClick={() => window.print()}
                title="Skriv ut"
              >
                🖨 Skriv ut
              </button>
            </span>
          </h2>
          {format === 'html' ? (
            <div
              className="preview html-preview"
              dangerouslySetInnerHTML={{ __html: output }}
            />
          ) : (
            <pre className="preview text-preview">{output}</pre>
          )}
        </section>
      </main>
    </div>
  )
}
