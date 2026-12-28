import { describe, expect, it } from "vitest"
import { snippet } from "../snippet"

describe("snippet", () => {
  const long = `${"before ".repeat(40)}the goat sleeps ${"after ".repeat(40)}`.trim()

  it("leaves short text alone", () => {
    expect(snippet("The goat sleeps.", "goat")).toBe("The goat sleeps.")
  })

  it("cuts long text to whole words around the first match", () => {
    const cut = snippet(long, "goat")
    expect(cut).toMatch(/^… before .*the goat sleeps.* after …$/)
    expect(cut.length).toBeLessThan(260)
  })

  it("starts at the beginning when the match is near it", () => {
    expect(snippet(long, "before")).toMatch(/^before before .* …$/)
  })
})
