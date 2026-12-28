import { cleanup, render, screen, within } from "@testing-library/react"
import { act } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { chapters } from "@/content/chapters"
import { findChapter } from "@/content/findChapter"
import { ChapterPage } from "../ChapterPage"

describe("a footnote marker", () => {
  afterEach(cleanup)

  it("shows the whole note, with its formatting, and leaves the address alone", async () => {
    render(<ChapterPage chapter={findChapter("greetings")!} />)
    const address = location.href
    await press(screen.getByRole("button", { name: "Footnote 5" }))
    const note = await screen.findByRole("dialog", { name: "Footnote 5" })
    expect(note).toHaveTextContent(/^The palatal ñ is officially .*reasons: 1 because .*with ŋ\.$/)
    expect(within(note).getAllByText("ñ")[0].tagName).toBe("B")
    expect(location.href).toBe(address)
  })

  it.each(chapters.filter(chapter => chapter.footnotes))("works in $id", async chapter => {
    render(<ChapterPage chapter={chapter} />)
    for (const [index] of chapter.footnotes!.entries()) {
      const name = `Footnote ${index + 1}`
      await press(screen.getByRole("button", { name }))
      expect(await screen.findByRole("dialog", { name })).not.toBeEmptyDOMElement()
    }
  })
})

/** Click something and let what it opens settle. */
const press = (
  /** What to click. */
  element: HTMLElement,
) => act(async () => element.click())
