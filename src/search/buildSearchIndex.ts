import { targetTitles } from "@/content/targetTitles"
import { sectionTitles } from "@/content/sectionTitles"
import type { Block, Chapter, Language, Markup } from "@/content/types"
import { markupText } from "@/markup/markupText"
import { nodesText } from "@/markup/nodesText"
import { parseMarkup } from "@/markup/parseMarkup"
import type { Inline } from "@/markup/types"
import { webReferences } from "@/markup/webReferences"
import { blockAnchor } from "@/content/blockAnchor"
import type { SearchEntry } from "./types"

/** List everything worth finding: words, phrases, examples, headings, explanations and texts. */
export function buildSearchIndex(
  /** The chapters to read. */
  chapters: Chapter[],
): SearchEntry[] {
  return chapters.flatMap(chapter =>
    chapter.sections.flatMap((section, index) => {
      const title =
        section.kind === "opening" ? markupText(chapter.topic) : sectionTitles[section.kind]
      return indexBlocks(section.blocks, `${index}`, { chapterId: chapter.id, heading: title })
    }),
  )
}

/** Index some blocks, keeping track of the heading they fall under. */
const indexBlocks = (
  /** The blocks. */
  blocks: Block[],
  /** Where they sit in the chapter. */
  path: string,
  /** The chapter and the heading over them. */
  place: Place,
): SearchEntry[] => {
  let { heading } = place
  return blocks.flatMap((block, index) => {
    if (block.type === "heading") heading = markupText(block.text)
    return indexBlock(block, `${path}-${index}`, { ...place, heading })
  })
}

/** Index one block. */
const indexBlock = (
  /** The block. */
  block: Block,
  /** Where it sits in the chapter. */
  path: string,
  /** The chapter and heading. */
  place: Place,
): SearchEntry[] => {
  /** Make an entry at this block or one of its rows. */
  const entry = (
    kind: SearchEntry["kind"],
    text: { pular?: string; english?: string },
    row?: number | string,
  ): SearchEntry => ({
    kind,
    pular: text.pular ?? "",
    english: text.english ?? "",
    ...place,
    anchor: blockAnchor(path, row),
  })

  switch (block.type) {
    case "heading":
      if (block.only === "print") return []
      return [{ ...entry("topic", { english: markupText(block.text) }), anchor: block.id }]
    case "vocab":
      return block.rows.flatMap((row, index) => {
        if (block.columns.length < 4)
          return [entry("word", byLanguage(row, block.columns, ", "), index)]
        const [left, right] = [row.slice(0, 2), row.slice(2)]
        return [
          entry("word", byLanguage(left, block.columns, ", "), index),
          ...(right.some(Boolean)
            ? [entry("word", byLanguage(right, block.columns.slice(2), ", "), `${index}b`)]
            : []),
        ]
      })
    case "phrases":
      return block.rows.map(([pular, english], index) =>
        entry("phrase", { pular: markupText(pular), english: markupText(english) }, index),
      )
    case "examples":
      return block.rows.map((row, index) =>
        entry("example", byLanguage(row, block.columns, " – "), index),
      )
    case "phrase":
    case "proverb":
      return [
        entry("phrase", { pular: markupText(block.pular), english: markupText(block.english) }),
      ]
    case "cartoon-title":
      return [
        entry("phrase", {
          pular: block.parts.map(part => markupText(part.pular)).join(" – "),
          english: block.parts.map(part => markupText(part.english ?? "")).join(" – "),
        }),
      ]
    case "dialogue":
      return [
        entry("passage", {
          pular: [...block.lines, ...(block.right ?? [])].map(markupText).join(" "),
        }),
      ]
    case "panels":
      return [
        entry("passage", {
          pular: block.panels
            .flat()
            .map(line => markupText(line.text))
            .join(" "),
        }),
      ]
    case "gloss":
      return block.entries.map((source, index) => entry("word", splitGloss(source), index))
    case "p":
      return [entry("passage", { english: referencedText(block.text) })]
    case "story":
      return [entry("passage", { pular: markupText(block.text) })]
    case "list":
      return block.items.map((item, index) =>
        entry("passage", { english: referencedText(item) }, index),
      )
    case "table":
      return block.rows.map((row, index) =>
        entry(
          "passage",
          {
            pular: row
              .map(cell => markupText(cell.text))
              .filter(Boolean)
              .join(" · "),
          },
          index,
        ),
      )
    case "note":
      return indexBlocks(block.blocks, path, place)
    case "exercise":
      return block.blocks.flatMap((part, index) =>
        part.type === "note" ? indexBlock(part, `${path}-${index}`, place) : [],
      )
    default:
      return []
  }
}

/** Join a row's Pular cells and its English cells. */
const byLanguage = (
  /** The cells. */
  row: Markup[],
  /** The language of each. */
  columns: Language[],
  /** What to put between cells in the same language. */
  between: string,
) => {
  const join = (language: Language) =>
    row
      .filter((cell, index) => columns[index] === language && !/^[{}]?$/.test(cell))
      .map(markupText)
      .join(between)
  return { pular: join("pular"), english: join("english") }
}

/** Split a gloss, whose Pular is bold and comes first, from its meaning. */
const splitGloss = (
  /** Such as `<b>sari</b> rabbit`. */
  source: Markup,
) => {
  const nodes = parseMarkup(source)
  const last = nodes.findLastIndex(node => typeof node !== "string" && holdsBold(node))
  // a closing bracket or period after the bold belongs to the Pular
  const [, tail, english] = /^([).…]*)(.*)$/s.exec(nodesText(nodes.slice(last + 1)))!
  return { pular: `${nodesText(nodes.slice(0, last + 1))}${tail}`.trim(), english: english.trim() }
}

/** Is any of this bold? */
const holdsBold = (
  /** A string or tagged run. */
  node: Inline,
): boolean => typeof node !== "string" && (node.tag === "b" || node.children.some(holdsBold))

/** A paragraph's words, with page references named as the web edition names them. */
const referencedText = (
  /** The paragraph. */
  source: Markup,
) =>
  nodesText(webReferences(parseMarkup(source), targetTitles))
    .replace(/\s+/g, " ")
    .trim()

/** Where an entry is. */
type Place = Pick<SearchEntry, "chapterId" | "heading">
