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

  for (const path of ["/", "/greetings", "/reference-tables", "/search?q=goat"])
    test(`starts ${path} beside the chapter list, however wide the window`, async ({ page }) => {
      await page.goto(path)
      const main = page.getByRole("main")
      const content = main.locator("> *").first()
      /** How far the content starts from the chapter list. */
      const inset = async () => (await content.boundingBox())!.x - (await main.boundingBox())!.x
      await page.setViewportSize({ width: 1600, height: 900 })
      expect(await inset()).toBe(0)
      await page.setViewportSize({ width: 2400, height: 900 })
      expect(await inset()).toBe(0)
    })
})
