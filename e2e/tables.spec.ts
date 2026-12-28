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
    const bottom = await textBottom(row.locator("th, td").filter({ hasText: heading }))
    expect(await textBottom(row.locator("th, td").filter({ hasText: neighbor }))).toBeCloseTo(
      bottom,
      0,
    )
  })

/** Where the last line of a cell's text ends. */
const textBottom = (
  /** A table cell. */
  cell: Locator,
) =>
  cell.evaluate(node => {
    const range = document.createRange()
    range.selectNodeContents(node)
    return Math.max(...[...range.getClientRects()].map(rect => rect.bottom))
  })
