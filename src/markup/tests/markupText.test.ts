import { describe, expect, it } from "vitest"
import { markupText } from "../markupText"

describe("markupText", () => {
  it("drops the tags and keeps the words", () => {
    expect(markupText("<b>Miɗo</b> weelaa &amp; <i>donɗa</i>")).toBe("Miɗo weelaa & donɗa")
  })

  it("turns a line break into a space", () => {
    expect(markupText("I greet you.<br/>[plural]")).toBe("I greet you. [plural]")
  })

  it("leaves out footnote marks and blanks", () => {
    expect(markupText('Oo-o!<fn id="3"/> <blank w="6"/>')).toBe("Oo-o!")
  })

  it("keeps the wording for the edition asked for", () => {
    const source = "listed <print>to the right</print><web>below</web>."
    expect(markupText(source)).toBe("listed below.")
  })
})
