import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { chapters } from "@/content/chapters"
import { searchIndex } from "@/search/searchIndex"
import { ChapterPage } from "../ChapterPage"

describe.each(chapters)("the page for $id", chapter => {
  afterEach(cleanup)

  it("has a place for everything the search and the links lead to", () => {
    const errors = vi.spyOn(console, "error")
    const { container } = render(<ChapterPage chapter={chapter} />)
    const ids = [...container.querySelectorAll("[id]")].map(element => element.id)
    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([])

    const found = searchIndex().filter(entry => entry.chapterId === chapter.id)
    expect(found.filter(entry => !ids.includes(`${chapter.id}/${entry.anchor}`))).toEqual([])

    const links = [...container.querySelectorAll("a")]
      .map(link => link.getAttribute("href")!.split("#"))
      .filter(([path, hash]) => hash && path === `/${chapter.id}`)
    expect(links.filter(([, hash]) => !ids.includes(`${chapter.id}/${hash}`))).toEqual([])
    expect(errors).not.toHaveBeenCalled()
  })
})
