import { describe, expect, it } from "vitest"
import { parseMarkup } from "../parseMarkup"

describe("parseMarkup", () => {
  it("returns plain text as a single node", () => {
    expect(parseMarkup("On jaraama.")).toEqual(["On jaraama."])
  })

  it("nests tagged text", () => {
    expect(parseMarkup("I am <i>very <b>hungry</b></i>.")).toEqual([
      "I am ",
      { tag: "i", children: ["very ", { tag: "b", children: ["hungry"] }] },
      ".",
    ])
  })

  it("decodes entities after finding the tags", () => {
    expect(parseMarkup("Food, drink &amp; &lt;b&gt;")).toEqual(["Food, drink & <b>"])
  })

  it("reads attributes on self-closing tags", () => {
    expect(parseMarkup('See <page to="food/the-stative"/><br/>')).toEqual([
      "See ",
      { tag: "page", attributes: { to: "food/the-stative" }, children: [] },
      { tag: "br", children: [] },
    ])
  })

  it("keeps an answer inside a blank", () => {
    expect(parseMarkup('Ko <blank w="6">mi</blank> jannoowo')).toEqual([
      "Ko ",
      { tag: "blank", attributes: { w: "6" }, children: ["mi"] },
      " jannoowo",
    ])
  })

  it.each([
    ["an unknown tag", "<em>x</em>"],
    ["a tag left open", "<b>x"],
    ["tags closed out of order", "<b><i>x</b></i>"],
    ["a stray closing tag", "x</b>"],
  ])("rejects %s", (_, source) => {
    expect(() => parseMarkup(source)).toThrow()
  })
})
