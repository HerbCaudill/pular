import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { parseMarkup } from "../src/markup/parseMarkup"
import type { Element, Inline } from "../src/markup/types"
import { readAnswerKey } from "./readAnswerKey"
import { setPageLayout } from "./setPageLayout"

/* Build the letter and A4 editions of the book from the same content files the web app reads. The
   text is parsed here, so the Typst template only has to lay it out. */

const root = resolve(import.meta.dirname, "..")
const buildFolder = join(root, "pdf/.build")
const outputFolder = join(root, "public/pdf")

/** Write the parsed book, then typeset each edition. */
function main() {
  mkdirSync(buildFolder, { recursive: true })
  mkdirSync(outputFolder, { recursive: true })
  writeFileSync(join(buildFolder, "book.json"), JSON.stringify(readBook()))
  copyDrawings()

  for (const paper of papersToBuild()) {
    const output = join(outputFolder, `mido-waawi-pular-${paper}.pdf`)
    const started = performance.now()
    execFileSync(
      process.env.TYPST ?? "typst",
      [
        "compile",
        "--root",
        root,
        "--font-path",
        join(root, "fonts"),
        "--ignore-system-fonts",
        "--input",
        `paper=${paper}`,
        join(root, "pdf/book.typ"),
        output,
      ],
      { stdio: "inherit" },
    )
    // two pages side by side, scrolling, with the cover alone on the right as in a bound book
    writeFileSync(output, setPageLayout(readFileSync(output), "TwoColumnRight"))
    console.log(`${output} (${((performance.now() - started) / 1000).toFixed(1)} s)`)
  }
}

/** The sizes named on the command line, or both. */
function papersToBuild() {
  const named = process.argv.slice(2)
  return named.length > 0 ? named : ["letter", "a4"]
}

/** Copy the drawings, naming the condensed type the way Typst knows it: a width of Fira Sans. */
function copyDrawings() {
  mkdirSync(join(buildFolder, "art"), { recursive: true })
  for (const file of readdirSync(join(root, "art")).filter(file => file.endsWith(".svg"))) {
    const svg = readFileSync(join(root, "art", file), "utf8")
    writeFileSync(
      join(buildFolder, "art", file),
      svg.replaceAll(
        'font-family="Fira Sans Condensed"',
        'font-family="Fira Sans" font-stretch="condensed"',
      ),
    )
  }
}

/** Read the cover and every chapter with their text parsed, with its answer key, plus the size of each drawing. */
function readBook() {
  const folder = join(root, "content/chapters")
  const chapters = readdirSync(folder)
    .filter(file => file.endsWith(".json"))
    .sort()
    .map(file => {
      const chapter = JSON.parse(readFileSync(join(folder, file), "utf8"))
      const key = readAnswerKey(chapter, join(root, "content/answers", file))
      return { ...(placeFootnotes(parseText(chapter)) as object), key: parseText(key) }
    })
  const drawings = JSON.parse(readFileSync(join(root, "content/drawings.json"), "utf8"))
  const cover = parseText(JSON.parse(readFileSync(join(root, "content/cover.json"), "utf8")))
  return { chapters, cover, drawings }
}

/** Replace every marked-up string in a chapter with its parsed form. */
function parseText(
  /** Any value from a content file. */
  value: unknown,
  /** The property the value came from. */
  key = "",
): unknown {
  if (typeof value === "string") return IDENTIFIERS.has(key) ? value : parseMarkup(value)
  if (Array.isArray(value)) return value.map(item => parseText(item, key))
  if (value === null || typeof value !== "object") return value
  return Object.fromEntries(
    Object.entries(value).map(([name, item]) => [name, parseText(item, name)]),
  )
}

/**
 * Give each footnote's mark the text of its note. Typst then knows how tall the notes are from its
 * first pass, and it has only five passes to settle the layout.
 */
function placeFootnotes(
  /** A chapter with its text parsed. */
  chapter: unknown,
): unknown {
  const { footnotes = [] } = chapter as { footnotes?: Inline[][] }
  const place = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(place)
    if (value === null || typeof value !== "object") return value
    const placed = Object.fromEntries(
      Object.entries(value).map(([name, item]) => [name, place(item)]),
    )
    if (placed.tag !== "fn") return placed
    const { id } = (value as Element).attributes ?? {}
    return { ...placed, note: footnotes[Number(id) - 1] }
  }
  return place(chapter)
}

/** Properties that hold names rather than text. A grid's `columns` are names too. */
const IDENTIFIERS = new Set([
  "type",
  "kind",
  "id",
  "to",
  "art",
  "icon",
  "only",
  "shade",
  "columns",
  "rules",
  "letter",
  "label",
])

main()
