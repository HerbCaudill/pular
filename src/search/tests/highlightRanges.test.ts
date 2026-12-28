import { describe, expect, it } from "vitest"
import { highlightRanges } from "../highlightRanges"

/** The parts of a text a query marks. */
const marked = (
  /** What is shown. */
  text: string,
  /** What someone typed. */
  query: string,
) => highlightRanges(text, query).map(([start, end]) => text.slice(start, end))

describe("highlightRanges", () => {
  it("marks the original letters that match", () => {
    expect(marked("Ɓeyngu yi’al", "bey yial")).toEqual(["Ɓey", "yi’al"])
  })

  it("marks beginnings of words, and middles only for longer queries", () => {
    expect(marked("kala ka suka", "ka")).toEqual(["ka", "ka"])
    expect(marked("hirtugol", "tugol")).toEqual(["tugol"])
  })
})
