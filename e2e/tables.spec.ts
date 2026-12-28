import { expect, test, type Locator } from "@playwright/test"

for (const { path, heading, neighbor } of [
  { path: "/family", heading: "People", neighbor: "Things," },
  { path: "/reference-tables", heading: "big", neighbor: "Definite" },
])
  test(`sits the column heading "${heading}" on the same line as its neighbor`, async ({
    page,
  }) => {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready)
    const row = page
      .getByRole("row")
      .filter({ hasText: heading })
      .filter({ hasText: neighbor })
      .first()
    const [bottom, neighborBottom] = await textBottoms(row, [heading, neighbor])
    expect(neighborBottom).toBeCloseTo(bottom, 0)
  })

test("draws no lines around forms joined by braces", async ({ page }) => {
  await page.goto("/family")
  const table = page.getByRole("table").filter({ hasText: "our father" })
  const borders = await table.evaluate(node =>
    [node, ...node.querySelectorAll("td")].map(element => getComputedStyle(element).borderWidth),
  )
  expect(new Set(borders)).toEqual(new Set(["0px"]))
})

/**
 * Where the last line of text ends in the first cell holding each of these words. They are measured
 * together, because the page can move between one measurement and the next while chapters are added.
 */
const textBottoms = (
  /** A table row. */
  row: Locator,
  /** A word from each cell to measure. */
  words: string[],
) =>
  row.evaluate(
    (node, words) =>
      words.map(word => {
        const cell = [...node.querySelectorAll("th, td")].find(it => it.textContent.includes(word))!
        const range = document.createRange()
        range.selectNodeContents(cell)
        return Math.max(...[...range.getClientRects()].map(rect => rect.bottom))
      }),
    words,
  )
