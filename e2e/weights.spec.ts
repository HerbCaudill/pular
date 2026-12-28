import { expect, test, type Page } from "@playwright/test"

test("sets every footnote number in one style", async ({ page }) => {
  await page.goto("/greetings")
  await expect(page.getByRole("article")).toHaveCount(15)
  const styles = await page.getByRole("button", { name: /^Footnote \d+$/ }).evaluateAll(marks =>
    marks.map(mark => {
      const { fontFamily, fontSize, fontStyle, fontWeight, letterSpacing, color } =
        getComputedStyle(mark)
      return [fontFamily, fontSize, fontStyle, fontWeight, letterSpacing, color].join(" ")
    }),
  )
  expect(styles.length).toBeGreaterThan(10)
  expect([...new Set(styles)]).toHaveLength(1)
  expect(styles[0]).toMatch(/Fira Sans.* normal 400 /)
})

test("sets table headings between regular and bold, in a font of their own", async ({ page }) => {
  await page.goto("/family")
  for (const name of ["Things, animals", "People"])
    await expect(page.getByRole("columnheader", { name, exact: true }).first()).toHaveCSS(
      "font-weight",
      "500",
    )
  await expect.poll(() => loadedFaces(page)).toContain("Fira Sans Condensed 500 normal")
})

test("uses a lighter bold within light text only", async ({ page }) => {
  await page.goto("/reference-tables")
  const table = page.getByRole("table").filter({ hasText: "diminutive (pejorative)" })
  await expect(table.locator("b").filter({ hasText: /^kun$/ })).toHaveCSS("font-weight", "500")
  await expect(table.getByText("ngel", { exact: true })).toHaveCSS("font-weight", "600")
  const note = page.getByRole("complementary").filter({ hasText: "The little word" }).first()
  await expect(note.locator("p b").filter({ hasText: /^woo$/ }).first()).toHaveCSS(
    "font-weight",
    "500",
  )
  await expect.poll(() => loadedFaces(page)).toContain("Fira Sans Condensed 500 italic")
})

/** The fonts the page has loaded so far. */
const loadedFaces = (
  /** The page. */
  page: Page,
) =>
  page.evaluate(() =>
    [...document.fonts]
      .filter(face => face.status === "loaded")
      .map(face => `${face.family.replaceAll('"', "")} ${face.weight} ${face.style}`),
  )
