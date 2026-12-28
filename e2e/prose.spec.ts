import { expect, test, type Locator } from "@playwright/test"

test("sets introductions and grammar alike, smaller and closer than the Pular", async ({
  page,
}) => {
  await page.goto("/fable")
  const fable = page.getByRole("article", { name: "Fable", exact: true })
  const paragraph = (start: string) => fable.getByRole("paragraph").filter({ hasText: start })
  const introduction = await setting(paragraph("This is an example of a"))
  const grammar = await setting(paragraph("We have seen that verb forms"))
  const pular = await setting(paragraph("sari e nagge"))

  expect(grammar).toEqual(introduction)
  expect(introduction.size).toBeLessThanOrEqual(pular.size * 0.85)
  expect(introduction.line).toBeLessThanOrEqual(pular.line * 0.75)
})

/** The size of an element's text and the height of its lines, in pixels. */
const setting = (
  /** The element. */
  element: Locator,
) =>
  element.evaluate(node => {
    const style = getComputedStyle(node)
    return { size: parseFloat(style.fontSize), line: parseFloat(style.lineHeight) }
  })
