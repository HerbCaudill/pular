import { expect, test } from "@playwright/test"

for (const width of [1440, 768, 320])
  test(`fills the page with the cover at ${width} pixels wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/greetings")
    const main = page.getByRole("main")
    const article = page.getByRole("article", { name: "Greetings" })
    /** Where the text of a chapter starts, and how much room the page leaves after it. */
    const { left, width: pageWidth } = await article.evaluate(node => {
      const { x, width } = node.getBoundingClientRect()
      return { left: x + parseFloat(getComputedStyle(node).paddingLeft), width }
    })
    await page.goto("/")
    const cover = (await main.locator("[data-drawing=cover]").boundingBox())!
    const pageLeft = (await main.boundingBox())!.x
    expect(cover.x).toBeCloseTo(left, 0)
    // the same space on both sides
    expect(cover.width).toBeCloseTo(pageWidth - 2 * (left - pageLeft), 0)
    expect(cover.width / cover.height).toBeCloseTo(6200 / 5962, 2)
    expect(await main.evaluate(node => node.scrollWidth - node.clientWidth)).toBe(0)
  })
