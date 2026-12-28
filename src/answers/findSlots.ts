import drawings from "../../content/drawings.json"
import type { Block, DrawingSize, GridCell, Markup } from "@/content/types"
import { emptyBlanks } from "@/markup/emptyBlanks"
import { parseMarkup } from "@/markup/parseMarkup"
import { slotAt } from "./slotAt"
import type { Slot } from "./types"

/** Every place to write in an exercise, in reading order. */
export function findSlots(
  /** The exercise's blocks. */
  blocks: Block[],
  /** Where the exercise sits in the chapter. */
  path: string,
  /** Whether all the empty lines of a cell or question make one answer. */
  paragraphs = false,
): Slot[] {
  return blocks.flatMap((block, index) => slotsIn(block, `${path}-${index}`, paragraphs))
}

/** The places to write in one block. */
const slotsIn = (
  /** The block. */
  block: Block,
  /** Where it sits in the chapter. */
  path: string,
  /** Whether empty lines together make one answer. */
  paragraphs: boolean,
): Slot[] => {
  switch (block.type) {
    case "items":
      return block.items.flatMap(({ prompt, answers }, item) => [
        ...inText(prompt, slotAt(path, item)),
        ...inLines(
          answers.map(answer => (typeof answer === "string" ? answer : answer.text)),
          line => slotAt(path, item, line),
          paragraphs,
        ),
      ])
    case "grid":
      return block.rows.flatMap((row, index) =>
        row.flatMap((cell, column) => {
          // the first line under a question is the question itself
          const first = block.columns[column] === "answer" ? 0 : 1
          return inLines(
            toLines(cell).slice(first),
            line => slotAt(path, index, column, line + first),
            paragraphs,
          )
        }),
      )
    case "matching":
      return block.rows.flatMap((row, index) =>
        row.flatMap((cell, column) =>
          ["mark", "answer"].includes(block.columns[column]) && !cell
            ? [{ at: slotAt(path, index, column), lines: 1 }]
            : [],
        ),
      )
    case "conversation":
      return block.lines.flatMap(({ text }, line) => inText(text, slotAt(path, line)))
    case "lines":
      return [{ at: slotAt(path), lines: block.count }]
    case "art-lines":
      return [{ at: slotAt(path), lines: block.lines }]
    case "columns":
      return block.columns.map(({ lines }, column) => ({ at: slotAt(path, column), lines }))
    case "art": {
      const { blanks = [] }: DrawingSize = drawings[block.art as keyof typeof drawings]
      return blanks.map((_, blank) => ({ at: slotAt(path, blank), lines: 1 }))
    }
    default:
      return []
  }
}

/** The gaps in a line of text. */
const inText = (
  /** The text. */
  source: Markup,
  /** Where the text is. */
  at: string,
): Slot[] =>
  emptyBlanks(parseMarkup(source)).map((_, blank) => ({ at: `${at}/blank-${blank}`, lines: 1 }))

/** The empty ones among some lines, or all of them as one place if they are a paragraph's. */
const inLines = (
  /** What is on each line. */
  lines: Markup[],
  /** Where a line is. */
  at: (line: number) => string,
  /** Whether they are a paragraph's. */
  paragraph: boolean,
): Slot[] => {
  if (paragraph)
    return lines.some(Boolean) || !lines.length ? [] : [{ at: at(0), lines: lines.length }]
  return lines.flatMap((line, index) => (line ? [] : [{ at: at(index), lines: 1 }]))
}

/** A cell's lines. */
const toLines = (
  /** One string or several. */
  cell: GridCell,
) => (typeof cell === "string" ? [cell] : cell)
