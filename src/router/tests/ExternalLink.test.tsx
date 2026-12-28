import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { BookLinks } from "@/layout/BookLinks"
import { HomePage } from "@/pages/HomePage"

describe("links that lead out of the book", () => {
  afterEach(cleanup)

  it.each([
    ["at the foot of the chapter list", <BookLinks />, ["Letter", "A4", "Source on GitHub"]],
    ["on the front page", <HomePage />, ["Letter PDF", "A4 PDF", "on GitHub"]],
  ])("open in a new tab %s", (_, page, names) => {
    render(page)
    for (const name of names)
      expect(screen.getByRole("link", { name })).toHaveAttribute("target", "_blank")
  })

  it("leaves the links to chapters and sections in the same tab", () => {
    render(<HomePage />)
    const inside = screen
      .getAllByRole("link")
      .filter(link => !/\.pdf$|^https:/.test(link.getAttribute("href")!))
    expect(inside.length).toBeGreaterThan(0)
    for (const link of inside) expect(link).not.toHaveAttribute("target")
  })
})
