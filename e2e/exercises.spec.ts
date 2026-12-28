import { expect, test, type Locator, type Page } from "@playwright/test"

test("writes a translation in the same hand as its answer, in smaller capitals", async ({
  page,
}) => {
  await page.goto("/family")
  const answer = await lettering(page.getByText("Himo e jam."))
  const translation = await lettering(page.getByText("(she is well)"))
  expect(translation.family).toBe(answer.family)
  expect(translation.size).toBeLessThan(answer.size)
})

/** The face and size an element's text is set in. */
const lettering = (
  /** The smallest element holding the text. */
  text: Locator,
) =>
  text.evaluate(element => {
    const style = getComputedStyle(element)
    return { family: style.fontFamily, size: parseFloat(style.fontSize) }
  })

test("marks answers as they are written, and still has them on the next visit", async ({
  page,
}) => {
  await page.goto("/family#fun-with-numbers-part-1")
  const fields = exercise(page, "family/fun-with-numbers-part-1").getByRole("textbox")
  await fields.nth(0).click()
  await page.keyboard.type("sappo e dhidhi")
  await expect(fields.nth(0)).toHaveValue("sappo e ɗiɗi")
  await page.keyboard.press("Enter")
  await expect(fields.nth(1)).toBeFocused()
  await expect(page.getByLabel("Right")).toBeVisible()
  await page.reload()
  await expect(fields.nth(0)).toHaveValue("sappo e ɗiɗi")
})

test("puts a special letter where the cursor is", async ({ page }) => {
  await page.goto("/family#how-many-of-them-are-there")
  const field = exercise(page, "family/how-many-of-them-are-there").getByRole("textbox").first()
  await field.click()
  await page.keyboard.type("Ko e")
  await page.keyboard.press("ArrowLeft")
  await page.getByRole("button", { name: "ɓ", exact: true }).click()
  await page.keyboard.type("x")
  await expect(field).toHaveValue("Ko ɓxe")
  await expect(field).toBeFocused()
})

test("fills in a matching list by pressing the answers", async ({ page }) => {
  await page.goto("/greetings#matching")
  const list = exercise(page, "greetings/matching")
  await list.getByRole("button", { name: /^g\b/ }).click()
  await expect(list.getByRole("textbox").nth(0)).toHaveValue("g")
  await expect(list.getByRole("textbox").nth(1)).toBeFocused()
})

test("keeps answers in a drawing on its dotted lines", async ({ page }) => {
  await page.goto("/greetings#fill-in-the-blanks")
  const drawing = exercise(page, "greetings/fill-in-the-blanks")
  const lines = drawing.locator("line.blank")
  await expect(lines).toHaveCount(11)
  for (const index of [0, 1, 5, 10]) {
    const line = (await lines.nth(index).boundingBox())!
    const field = (await drawing.getByRole("textbox").nth(index).boundingBox())!
    expect(Math.abs(field.x - line.x)).toBeLessThan(2)
    expect(Math.abs(field.y + field.height - line.y)).toBeLessThan(3)
  }
})

/** One exercise on the page. */
const exercise = (
  /** The page. */
  page: Page,
  /** Its address. */
  id: string,
) => page.locator("[data-exercise]").filter({ has: page.locator(`[id="${id}"]`) })
