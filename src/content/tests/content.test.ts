import { describe, expect, it } from "vitest"
import type { RuledLines } from "../types"
import type { Element, Inline } from "@/markup/types"
import { parseMarkup } from "@/markup/parseMarkup"
import drawings from "../../../content/drawings.json"
import { chapters } from "../chapters"
import { targetTitles } from "../targetTitles"
import { pdfs } from "../pdfs"

/** The drawings themselves. */
const art = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>("../../../art/*.svg", {
      query: "?raw",
      import: "default",
      eager: true,
    }),
  ).map(([path, svg]) => [path.replace(/^.*\/(.*)\.svg$/, "$1"), svg]),
)

/** The addresses of the PDFs. */
const files = Object.keys(import.meta.glob("../../../public/pdf/*.pdf", { query: "?url" })).map(
  path => path.replace("../../../public", ""),
)

/** Every tagged run in some markup, however deep. */
const elementsIn = (
  /** Parsed markup. */
  nodes: Inline[],
): Element[] =>
  nodes.flatMap(node => (typeof node === "string" ? [] : [node, ...elementsIn(node.children)]))

/** Every marked-up string and drawing name in part of a chapter. */
const valuesIn = (
  /** Any part of a chapter. */
  value: unknown,
  /** The key it was under. */
  key = "",
): { key: string; text: string }[] => {
  if (typeof value === "string") return [{ key, text: value }]
  if (typeof value !== "object" || value === null) return []
  return Object.entries(value).flatMap(([name, inner]) =>
    valuesIn(inner, Array.isArray(value) ? key : name),
  )
}

describe.each(chapters)("the content of $id", chapter => {
  const values = valuesIn(chapter)
  const elements = values.flatMap(({ text }) => elementsIn(parseMarkup(text)))

  it("points every page reference at a heading", () => {
    const targets = elements.filter(({ tag }) => tag === "page").map(e => e.attributes!.to)
    expect(targets.filter(target => !targetTitles.has(target))).toEqual([])
  })

  it("points every contents entry at a heading", () => {
    const targets = (chapter.contents ?? []).flatMap(({ items }) => items.map(({ to }) => to))
    expect(targets.filter(target => !targetTitles.has(`${chapter.id}/${target}`))).toEqual([])
  })

  it("mentions every footnote exactly once, in order", () => {
    const mentioned = elements.filter(({ tag }) => tag === "fn").map(e => Number(e.attributes!.id))
    const written = (chapter.footnotes ?? []).map((_, index) => index + 1)
    expect(mentioned.toSorted((a, b) => a - b)).toEqual(written)
  })

  it("draws every special line inside its table", () => {
    const outside = chapter.sections
      .flatMap(({ blocks }) => blocks)
      .filter(block => block.type === "table")
      .flatMap(({ rules, rows }) => {
        if (rules === "none") return []
        const width = rows[0].reduce((sum, { colspan = 1 }) => sum + colspan, 0)
        const beyond = (lines: RuledLines = {}, count: number) =>
          Object.values(lines)
            .flat()
            .filter(line => line < 1 || line >= count)
        return [...beyond(rules.columns, width), ...beyond(rules.rows, rows.length)]
      })
    expect(outside).toEqual([])
  })

  it("uses only drawings that exist", () => {
    const names = values.filter(({ key }) => key === "art").map(({ text }) => text)
    expect(names.filter(name => !art[name])).toEqual([])
  })
})

describe("the drawings", () => {
  it("are all measured, at their real size", () => {
    const real = Object.fromEntries(
      Object.entries(art).map(([name, svg]) => {
        const [, width, height] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svg)!
        return [name, { width: Number(width), height: Number(height) }]
      }),
    )
    const measured = Object.entries(drawings).map(([name, { width, height }]) => [
      name,
      { width, height },
    ])
    expect(Object.fromEntries(measured)).toEqual(real)
  })
})

describe("the printed editions", () => {
  it("are where the links say", () => {
    expect(pdfs.filter(({ href }) => !files.includes(href))).toEqual([])
  })
})
