import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { chapters } from "@/content/chapters"
import type { Block } from "@/content/types"
import { BlockView } from "../BlockView"
import { ChapterContext } from "../ChapterContext"

afterEach(cleanup)

describe("places to write", () => {
  it("gives every unanswered question its line, keeping the example on its own", () => {
    const lines = linesIn({
      type: "items",
      items: [
        { prompt: "One", answers: ["Go’o"] },
        { prompt: "Two", answers: [""] },
        { prompt: "Three", answers: ["", ""] },
      ],
    })
    expect(lines).toEqual(["Go’o", "", "", ""])
  })

  it("labels the lines of a question that has two answers", () => {
    const block: Block = {
      type: "items",
      items: [{ prompt: "Who?", answers: [{ label: "yes:", text: "" }] }],
    }
    expect(linesIn(block)).toEqual([""])
    expect(show(block).textContent).toContain("yes:")
  })

  it("rules a line under a grid's question where the book leaves one to answer on", () => {
    const lines = linesIn({
      type: "grid",
      columns: ["prompt", "answer"],
      rows: [
        [["I go.", "I went."], ""],
        [["I eat.", ""], ""],
      ],
    })
    expect(lines).toEqual(["I went.", "", "", ""])
  })

  it("rules as many lines as a paragraph takes", () => {
    expect(linesIn({ type: "lines", count: 4 })).toHaveLength(4)
  })

  it("rules lines beside a drawing to write about", () => {
    expect(linesIn({ type: "art-lines", art: "position-under", lines: 3 })).toHaveLength(3)
  })

  it("rules lines under each of two prompts set side by side", () => {
    const columns = [
      { prompt: "To the market", lines: 6 },
      { prompt: "To the hospital", lines: 6 },
    ]
    expect(linesIn({ type: "columns", columns })).toHaveLength(12)
  })

  it("leaves a box to draw in", () => {
    expect(boxesIn({ type: "draw-box" })).toBe(1)
  })

  it("leaves a box over each caption to draw it in", () => {
    expect(boxesIn({ type: "draw-panels", captions: ["One", "Two", "Three"] })).toBe(3)
  })
})

/** What is written on each line a block gives the reader. */
const linesIn = (
  /** The block. */
  block: Block,
) => [...show(block).querySelectorAll(".book-answer-line")].map(line => line.textContent)

/** How many boxes a block leaves to draw in. */
const boxesIn = (
  /** The block. */
  block: Block,
) => show(block).querySelectorAll(".book-draw-box").length

/** Show one block as part of a chapter. */
const show = (
  /** The block. */
  block: Block,
) =>
  render(
    <ChapterContext value={chapters[0]}>
      <BlockView block={block} path="0" />
    </ChapterContext>,
  ).container
