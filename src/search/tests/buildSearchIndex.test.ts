import { describe, expect, it } from "vitest"
import type { Block, Chapter } from "@/content/types"
import { buildSearchIndex } from "../buildSearchIndex"

/** Index a chapter with one vocabulary section. */
const index = (
  /** What the section holds. */
  ...blocks: Block[]
) => {
  const chapter: Chapter = {
    id: "food",
    kind: "competence",
    topic: "Food",
    sections: [{ kind: "vocabulary", blocks }],
  }
  return buildSearchIndex([chapter])
}

describe("buildSearchIndex", () => {
  it("lists words under the heading they follow", () => {
    const [heading, word] = index(
      { type: "heading", level: 3, id: "food-nouns", text: "Food nouns" },
      { type: "vocab", columns: ["pular", "english"], rows: [["<b>teew</b> ngun", "meat"]] },
    )
    expect(heading).toMatchObject({ kind: "topic", english: "Food nouns", anchor: "food-nouns" })
    expect(word).toMatchObject({
      kind: "word",
      pular: "teew ngun",
      english: "meat",
      heading: "Food nouns",
      anchor: "at-0-1-0",
    })
  })

  it("joins singular and plural, and splits lists printed two abreast", () => {
    const entries = index(
      {
        type: "vocab",
        columns: ["pular", "pular", "english"],
        rows: [["saaku on", "saakuuji ɗin", "bag"]],
      },
      {
        type: "vocab",
        columns: ["pular", "english", "pular", "english"],
        rows: [
          ["moyya", "well", "tinna", "quickly"],
          ["buy", "a lot", "", ""],
        ],
      },
    )
    expect(entries.map(entry => [entry.pular, entry.english])).toEqual([
      ["saaku on, saakuuji ɗin", "bag"],
      ["moyya", "well"],
      ["tinna", "quickly"],
      ["buy", "a lot"],
    ])
  })

  it("reaches inside notes and leaves exercises out, apart from their notes", () => {
    const entries = index({
      type: "exercise",
      id: "x",
      title: "Fun",
      blocks: [
        { type: "items", items: [{ prompt: "Ko hombo?", answers: [] }] },
        {
          type: "note",
          icon: "wisdom",
          blocks: [{ type: "proverb", pular: "Bingawal", english: "The spoon" }],
        },
      ],
    })
    expect(entries).toHaveLength(1)
    expect(entries[0]).toMatchObject({ kind: "phrase", pular: "Bingawal", anchor: "at-0-0-1-0" })
  })

  it("splits a gloss into the word and its meaning", () => {
    const [sari, ñiiri] = index({
      type: "gloss",
      entries: ["<r><b>sari</b></r> rabbit", "<r>ñiiri (</r>pl. <r><b>ñi’e</b>)</r> cooked grain"],
    })
    expect(sari).toMatchObject({ kind: "word", pular: "sari", english: "rabbit" })
    expect(ñiiri).toMatchObject({ pular: "ñiiri (pl. ñi’e)", english: "cooked grain" })
  })
})
