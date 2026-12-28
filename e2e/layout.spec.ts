import { expect, test } from "@playwright/test"
import { readdirSync } from "node:fs"

const chapterCount = readdirSync("content/chapters").filter(file => file.endsWith(".json")).length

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

test("sets the introduction's map across the margin, with the text around it", async ({
  page,
  isMobile,
}) => {
  await page.goto("/introduction")
  const chapter = page.getByRole("article", { name: "Introduction", exact: true })
  const figure = chapter.getByRole("figure")
  const map = (await figure.locator("[data-drawing]").boundingBox())!
  const caption = (await figure.locator("figcaption").boundingBox())!
  const heading = (await chapter.getByRole("heading", { name: "About Pular" }).boundingBox())!
  const text = (await chapter.getByText("Pular is in the Atlantic branch").boundingBox())!

  expect(caption.y).toBeGreaterThanOrEqual(map.y + map.height)
  if (isMobile) {
    // there is no margin, so the map fills the column above the text
    expect(map.width).toBeCloseTo(text.width, 0)
    expect(heading.y).toBeGreaterThan(caption.y + caption.height)
    return
  }
  expect(map.width).toBeGreaterThan(450)
  for (const beside of [heading, text]) {
    expect(beside.y).toBeLessThan(map.y + map.height)
    expect(beside.x + beside.width).toBeLessThan(map.x)
  }
  expect(caption.x).toBeGreaterThan(map.x + map.width / 2)
  expect(caption.x + caption.width).toBeCloseTo(map.x + map.width, 0)
})

test("fits every chapter on the narrowest phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 })
  await page.goto("/")
  // the chapters join the page one by one
  await expect(page.locator("main article")).toHaveCount(chapterCount, { timeout: 20_000 })
  const main = page.getByRole("main")
  expect(await main.evaluate(node => node.scrollWidth - node.clientWidth)).toBe(0)
})
