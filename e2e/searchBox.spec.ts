import { expect, test, type Page } from "@playwright/test"

test.describe("on a wide screen", () => {
  test.skip(({ isMobile }) => isMobile)

  test.beforeEach(async ({ page }) => {
    await page.goto("/greetings")
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible()
  })

  test("keeps the search box behind its icon until asked for", async ({ page }) => {
    const { box, icon } = search(page)
    await expect(box).toBeHidden()
    await expect(icon).toHaveAttribute("aria-expanded", "false")
    await icon.click()
    await expect(box).toBeFocused()
    await expect(icon).toHaveAttribute("aria-expanded", "true")
    await icon.click()
    await expect(box).toBeHidden()
    await expect(icon).toBeFocused()
  })

  test("opens from the keyboard and closes with Escape", async ({ page }) => {
    const { box, icon } = search(page)
    await page.keyboard.press("/")
    await expect(box).toBeFocused()
    await page.keyboard.press("Escape")
    await expect(box).toBeHidden()
    await expect(icon).toBeFocused()
    await page.keyboard.press("Enter")
    await expect(box).toBeFocused()
  })

  test("stays open while the results show, and no longer", async ({ page }) => {
    const { box, icon } = search(page)
    await page.keyboard.press("/")
    await page.keyboard.type("goat")
    await expect(page).toHaveURL("/search?q=goat")
    await expect(box).toBeVisible()
    await page
      .getByRole("link", { name: /mbeewa/ })
      .first()
      .click()
    await expect(page).toHaveURL(/#at-/)
    await expect(box).toBeHidden()
    await page.goBack()
    await expect(box).toHaveValue("goat")
    await icon.click()
    await expect(page).toHaveURL("/greetings")
    await expect(box).toBeHidden()
    await expect(icon).toBeFocused()
  })
})

/** The search box, and the icon that opens it. */
const search = (
  /** The page they are on. */
  page: Page,
) => ({
  box: page.getByRole("searchbox"),
  icon: page.getByRole("button", { name: "Search", exact: true }),
})
