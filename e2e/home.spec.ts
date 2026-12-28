import { expect, test } from "@playwright/test"
import drawings from "../content/drawings.json" with { type: "json" }

for (const width of [1440, 768, 320])
  test(`fills the page with the cover at ${width} pixels wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const main = page.getByRole("main")
    // the dev server can add styles after the page appears, so measure until they have settled
    await expect(async () => {
      await page.goto("/greetings")
      const article = page.getByRole("article", { name: "Greetings" })
      const chapter = await article.evaluate(node => {
        const { x, width } = node.getBoundingClientRect()
        return { left: x, width, padding: parseFloat(getComputedStyle(node).paddingLeft) }
      })
      await page.goto("/")
      const cover = (await main.locator("[data-drawing=cover]").boundingBox())!
      expect(cover.x).toBeCloseTo(chapter.left + chapter.padding, 0)
      expect(cover.width).toBeCloseTo(chapter.width - 2 * chapter.padding, 0)
      expect(cover.width / cover.height).toBeCloseTo(
        drawings.cover.width / drawings.cover.height,
        2,
      )
      expect(await main.evaluate(node => node.scrollWidth - node.clientWidth)).toBe(0)
    }).toPass({ timeout: 15_000 })
  })
