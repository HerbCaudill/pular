import { expect, test, type Locator } from "@playwright/test"

/** How large sans text is beside serif text, so that their small letters are the same height. */
const RATIO = 0.86

test("sets sans cells smaller than the serif cells beside them", async ({ page }) => {
  await page.goto("/reference-tables")
  const table = page.getByRole("table").filter({ hasText: "diminutive (pejorative)" })
  const cell = (text: string) => table.getByText(text, { exact: true })
  const serif = await fontSize(cell("gorel, pellel, barehel"))
  expect(await fontSize(cell("diminutive (pejorative)"))).toBeCloseTo(serif * RATIO, 1)
  expect(await fontSize(cell("ngel"))).toBeCloseTo(serif * RATIO, 1)
  expect(await fontSize(cell("-el"))).toBeCloseTo(serif * RATIO, 1)
})

test("sets sans words in serif text and in small sans cells smaller only once", async ({
  page,
}) => {
  await page.goto("/reference-tables")
  const table = page.getByRole("table").filter({ hasText: "diminutive (pejorative)" })
  const word = table.locator("b").filter({ hasText: /^kun$/ }).last()
  const around = table.getByText("plural of diminutive")
  expect(await fontSize(word)).toBeCloseTo(await fontSize(around), 1)
})

test("sets a table with no serif text at its full size", async ({ page }) => {
  await page.goto("/places-things")
  const table = page.getByRole("table", { name: "Some sample plurals" })
  expect(await fontSize(table.getByRole("cell").first())).toBe(16)
})

/** The size an element's text is set in, in pixels. */
const fontSize = (
  /** The element. */
  element: Locator,
) => element.evaluate(node => parseFloat(getComputedStyle(node).fontSize))
