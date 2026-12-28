import { expect, test } from "@playwright/test"

test.describe("on a wide screen", () => {
  test.skip(({ isMobile }) => isMobile)

  test("keeps the search beside the PDF links", async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto("/greetings")
    const search = await page.getByRole("search").boundingBox()
    const letter = await page
      .getByRole("banner")
      .getByRole("link", { name: "Letter" })
      .boundingBox()
    expect(letter!.x - (search!.x + search!.width)).toBeLessThan(20)
  })
})
