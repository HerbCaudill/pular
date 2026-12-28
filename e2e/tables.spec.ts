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
    const [baseline, neighborBaseline] = await baselines(row, [heading, neighbor])
    // browsers round where a line falls to whole pixels
    expect(Math.abs(neighborBaseline - baseline)).toBeLessThan(1)
  })

test("widens a narrow table to fit its name on one line", async ({ page, isMobile }) => {
  test.skip(isMobile, "a phone lets the name wrap")
  await page.goto("/ceremonies")
  await page.evaluate(() => document.fonts.ready)
  const table = page.getByRole("table", { name: "Some common adjectives" })
  const lines = await table.locator("caption").evaluate(caption => {
    const range = document.createRange()
    range.selectNodeContents(caption)
    return range.getClientRects().length
  })
  expect(lines).toBe(1)
})

test("ranks the lines of a table as the printed book does", async ({ page }) => {
  await page.goto("/places-things")
  const table = page.getByRole("table", { name: "Some generic nouns" })
  const edges = (name: string) =>
    table.getByRole("cell", { name }).or(table.getByRole("columnheader", { name })).first()
  await expect(edges("Singular")).toHaveCSS("border-bottom-style", "double")
  await expect(edges("Singular")).toHaveCSS("border-right-style", "dashed")
  await expect(edges("Generic")).toHaveCSS("border-right-style", "solid")
  await expect(edges("bareeru")).toHaveCSS("border-right-style", "dashed")
  await expect(edges("bareeru")).toHaveCSS("border-bottom-style", "solid")
  // the outer lines, which are the cells' own where the headings stay in view
  await expect(edges("Singular")).toHaveCSS("border-top-width", "1px")
  await expect(table.getByRole("row").last().getByRole("cell").first()).toHaveCSS(
    "border-bottom-width",
    "1px",
  )
})

test("draws a line where a cell that covers several rows ends", async ({ page }) => {
  await page.goto("/introductions")
  const table = page.getByRole("table", { name: "Subject & independent pronouns" })
  const singular = table
    .getByRole("rowheader", { name: "Singular" })
    .or(table.getByRole("columnheader", { name: "Singular" }))
  await expect(singular.first()).toHaveCSS("border-bottom-width", "2px")
  await expect(table.getByText("kanko")).toHaveCSS("border-bottom-width", "2px")
  await expect(table.getByText("mi", { exact: true })).toHaveCSS("border-bottom-width", "1px")
})

test("draws no lines around forms joined by braces", async ({ page }) => {
  await page.goto("/family")
  const table = page.getByRole("table").filter({ hasText: "our father" })
  const borders = await table.evaluate(node =>
    [node, ...node.querySelectorAll("td")].map(element => getComputedStyle(element).borderWidth),
  )
  expect(new Set(borders)).toEqual(new Set(["0px"]))
})

test("shades active, reflexive and passive rows in three steps", async ({ page }) => {
  await page.goto("/reference-tables")
  const table = page.getByRole("table").filter({ hasText: "with stative pronoun" })
  const shade = (name: string) =>
    table
      .getByText(name, { exact: true })
      .first()
      .evaluate(node => getComputedStyle(node.closest("th, td")!).backgroundColor)
  const shades = await Promise.all(["-ugol", "-agol", "-egol"].map(shade))
  expect(new Set(shades).size).toBe(3)
})

test("parts stative from the empty cell beside it", async ({ page }) => {
  await page.goto("/reference-tables")
  const table = page.getByRole("table").filter({ hasText: "with stative pronoun" })
  await expect(table.getByRole("cell", { name: "stative", exact: true })).toHaveCSS(
    "border-right-style",
    "solid",
  )
})

/**
 * The line that the last words stand on in the first cell holding each of these. They are measured
 * together, because the page can move between one measurement and the next while chapters are added.
 */
const baselines = (
  /** A table row. */
  row: Locator,
  /** A word from each cell to measure. */
  words: string[],
) =>
  row.evaluate(
    (node, words) =>
      words.map(word => {
        const cell = [...node.querySelectorAll("th, td")].find(it => it.textContent.includes(word))!
        // an empty inline block stands on the baseline
        const probe = document.createElement("span")
        probe.style.display = "inline-block"
        cell.append(probe)
        const { bottom } = probe.getBoundingClientRect()
        probe.remove()
        return bottom
      }),
    words,
  )
