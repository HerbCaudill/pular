import { describe, expect, it } from "vitest"
import { searchEntries } from "../searchEntries"
import type { SearchEntry } from "../types"

/** An entry with the fields a test doesn't care about filled in. */
const entry = (
  /** What it says in Pular. */
  pular: string,
  /** What that means. */
  english: string,
  /** What kind of entry it is. */
  kind: SearchEntry["kind"] = "word",
): SearchEntry => ({ kind, pular, english, chapterId: "food", anchor: "x", heading: "Food" })

/** The Pular of each result, in order. */
const search = (
  /** Entries to search. */
  entries: SearchEntry[],
  /** What someone typed. */
  query: string,
) => searchEntries(entries, query).map(result => result.pular)

describe("searchEntries", () => {
  it("finds hooked letters from plain ones", () => {
    expect(search([entry("ɓiraadam", "milk"), entry("kosam", "sour milk")], "bir")).toEqual([
      "ɓiraadam",
    ])
  })

  it("searches the English side too", () => {
    expect(search([entry("ɓiraadam", "milk"), entry("teew", "meat")], "milk")).toEqual(["ɓiraadam"])
  })

  it("puts whole words before beginnings, and beginnings before middles", () => {
    const entries = [entry("hirtugol", "x"), entry("tugolal", "x"), entry("tugol", "x")]
    expect(search(entries, "tugol")).toEqual(["tugol", "tugolal", "hirtugol"])
  })

  it("puts the letters as typed first", () => {
    expect(search([entry("buttugol", "get fat"), entry("ɓuttugol", "heal")], "ɓuttugol")).toEqual([
      "ɓuttugol",
      "buttugol",
    ])
  })

  it("needs every word, on either side", () => {
    const entries = [entry("saare nden", "the town"), entry("suudu ndun", "the house")]
    expect(search(entries, "the saare")).toEqual(["saare nden"])
  })

  it("finds a verb listed without its “to”", () => {
    expect(search([entry("yahugol", "go"), entry("arugol", "come")], "to go")).toEqual(["yahugol"])
  })

  it("ignores middles for one or two letters", () => {
    expect(search([entry("suka", "young person")], "ka")).toEqual([])
  })

  it("finds nothing for an empty query", () => {
    expect(search([entry("suka", "young person")], "  ")).toEqual([])
  })
})
