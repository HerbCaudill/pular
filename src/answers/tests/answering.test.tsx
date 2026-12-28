import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { BlockView } from "@/book/BlockView"
import { ChapterContext } from "@/book/ChapterContext"
import { findChapter } from "@/content/findChapter"
import type { Exercise } from "@/content/types"
import { answerStore } from "../answerStore"

afterEach(cleanup)
beforeEach(() => {
  const ids = Object.keys(JSON.parse(localStorage.getItem("pular-answers") ?? "{}"))
  const blank = { text: "", checked: false, shown: false }
  answerStore.setAll(Object.fromEntries(ids.map(id => [id, blank])))
})

describe("typing the special letters", () => {
  it.each([
    ["bh", "ɓ"],
    ["dh", "ɗ"],
    ["yh", "ƴ"],
    ["ny", "ñ"],
    ["Bh", "Ɓ"],
  ])("turns %s into %s", (pair, letter) => {
    const [field] = show("family", "how-many-of-them-are-there")
    type(field, pair)
    expect(field.value).toBe(letter)
  })

  it("puts the two letters back if the reader deletes straight away", () => {
    const [field] = show("family", "how-many-of-them-are-there")
    type(field, "Tony")
    expect(field.value).toBe("Toñ")
    fireEvent.keyDown(field, { key: "Backspace" })
    expect(field.value).toBe("Tony")
    type(field, "a")
    expect(field.value).toBe("Tonya")
  })

  it("leaves English alone, in a column of its own or in parentheses", () => {
    const [, english] = show("places-things", "one-goat-many-goats")
    type(english, "many")
    expect(english.value).toBe("many")
    cleanup()
    const [field] = show("family", "how-many-of-them-are-there")
    type(field, "(many")
    expect(field.value).toBe("(many")
  })
})

describe("answering an exercise", () => {
  it("says when an answer is right, and goes on to the next", () => {
    const [first, second] = show("family", "fun-with-numbers-part-1")
    first.focus()
    type(first, "sappo e ɗiɗi")
    fireEvent.keyDown(first, { key: "Enter" })
    expect(screen.getByLabelText("Right")).toBeInTheDocument()
    expect(second).toHaveFocus()
  })

  it("lets the reader try again before showing the answer", () => {
    const [first] = show("family", "fun-with-numbers-part-1")
    first.focus()
    type(first, "sappo")
    fireEvent.keyDown(first, { key: "Enter" })
    expect(screen.getByLabelText("Not quite")).toBeInTheDocument()
    expect(first).toHaveFocus()
    expect(screen.queryByText("sappo e ɗiɗi")).not.toBeInTheDocument()
    fireEvent.click(within(screen.getByRole("status")).getByText("Show answer"))
    expect(screen.getByText("sappo e ɗiɗi")).toBeInTheDocument()
  })

  it("corrects the spelling of the wording the reader chose, not of the first one we list", () => {
    const fields = show("places-things", "youre-the-patron")
    type(fields[4], "Joodo ka taabal")
    fireEvent.blur(fields[4])
    expect(screen.getByText("Jooɗo ka taabal.")).toBeInTheDocument()
    expect(screen.queryByText("Jooɗo ka hoore taabal.")).not.toBeInTheDocument()
  })

  it("sets ours beside an answer that could be right in other words", () => {
    const [first] = show("greetings", "translation-drill")
    type(first, "En ontuma kadi")
    fireEvent.blur(first)
    expect(screen.queryByLabelText("Not quite")).not.toBeInTheDocument()
    expect(screen.getByText("En ontuma.")).toBeInTheDocument()
  })

  it("matches a prompt with the answer that is pressed", () => {
    const [first] = show("greetings", "matching")
    first.focus()
    fireEvent.click(screen.getByRole("button", { name: /^g/ }))
    expect(first.value).toBe("g")
    expect(screen.getByLabelText("Right")).toBeInTheDocument()
  })

  it("shows every answer, and clears the reader’s own with a way back", () => {
    const [first] = show("family", "fun-with-numbers-part-1")
    type(first, "sappo")
    fireEvent.click(screen.getByRole("button", { name: "Show answers" }))
    expect(screen.getByText("cappanɗe nay e tati")).toBeInTheDocument()
    expect(screen.getByText("noogay e ɗiɗi")).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "Clear mine" }))
    expect(first.value).toBe("")
    fireEvent.click(screen.getByRole("button", { name: "Undo clear" }))
    expect(first.value).toBe("sappo")
  })

  it("keeps answers for the next visit", () => {
    const [first] = show("family", "fun-with-numbers-part-1")
    type(first, "sappo")
    expect(localStorage.getItem("pular-answers")).toContain("sappo")
  })
})

/** Show an exercise from the book, and find its fields. */
const show = (
  /** Its chapter's id. */
  chapterId: string,
  /** Its own id. */
  id: string,
) => {
  const chapter = findChapter(chapterId)!
  const exercise = chapter.sections
    .flatMap(({ blocks }) => blocks)
    .find((block): block is Exercise => block.type === "exercise" && block.id === id)!
  const { container } = render(
    <ChapterContext value={chapter}>
      <BlockView block={exercise} path="0" />
    </ChapterContext>,
  )
  return [...container.querySelectorAll<HTMLTextAreaElement>("[data-answer]")]
}

/** Type at the end of a field, one letter at a time as a keyboard does. */
const type = (
  /** The field. */
  field: HTMLTextAreaElement,
  /** What to type. */
  text: string,
) => {
  for (const letter of text) {
    field.setRangeText(letter, field.value.length, field.value.length, "end")
    fireEvent(
      field,
      new InputEvent("input", { bubbles: true, inputType: "insertText", data: letter }),
    )
  }
}
