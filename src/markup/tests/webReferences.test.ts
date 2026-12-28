import { describe, expect, it } from "vitest"
import { parseMarkup } from "../parseMarkup"
import { webReferences } from "../webReferences"
import type { Inline } from "../types"

const titles = new Map([
  ["food", "Food"],
  ["food/the-stative", "The stative"],
  ["body/object-pronouns", "Object pronouns"],
  ["body", "Body"],
])

/** The words a reader sees after references are rewritten, with links in brackets. */
const shown = (
  /** Marked-up text. */
  source: string,
) => webReferences(parseMarkup(source), titles).map(text).join("")

/** One node's words. */
const text = (
  /** A string or tagged run. */
  node: Inline,
): string => {
  if (typeof node === "string") return node
  const inside = node.children.map(text).join("")
  return node.tag === "page" ? `[${inside}]` : inside
}

describe("webReferences", () => {
  it("names the place instead of the page", () => {
    expect(shown('(see page <page to="food/the-stative"/>)')).toBe("(see [The stative])")
  })

  it("reads naturally after “on page”", () => {
    expect(shown('The table is on page <page to="food/the-stative"/>.')).toBe(
      "The table is under [The stative].",
    )
  })

  it("names the chapter when the text already names the heading", () => {
    expect(shown('See “Object pronouns,” page <page to="body/object-pronouns"/>.')).toBe(
      "See “Object pronouns,” in [Body].",
    )
  })

  it("handles several pages and references inside other markup", () => {
    expect(shown('<i>see pages <page to="food"/> and <page to="food/the-stative"/></i>')).toBe(
      "see [Food] and [The stative]",
    )
  })

  it("rejects a reference that leads nowhere", () => {
    expect(() => shown('page <page to="food/nothing"/>')).toThrow("food/nothing")
  })
})
