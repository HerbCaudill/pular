import { expect, test } from "@playwright/test"
import { readdirSync } from "node:fs"

const chapterCount = readdirSync("content/chapters").filter(file => file.endsWith(".json")).length

test.describe("on a wide screen", () => {
  test.skip(({ isMobile }) => isMobile)

  test("keeps the search and the PDF links in the sidebar while the contents scroll", async ({
    page,
  }) => {
    await page.goto("/greetings")
    const main = (await page.getByRole("main").boundingBox())!
    // there is no bar across the top of the page
    expect(main.y).toBe(0)
    const parts = [
      page.getByRole("link", { name: "Miɗo waawi Pular!" }),
      page.getByRole("button", { name: "Search", exact: true }),
      page.getByRole("link", { name: "Letter", exact: true }),
    ]
    /** Where the heading, search icon and first PDF link are. */
    const boxes = () => Promise.all(parts.map(async part => (await part.boundingBox())!))
    const before = await boxes()
    for (const box of before) expect(box.x + box.width).toBeLessThan(main.x)
    const [heading, search, letter] = before
    // the search icon ends the heading's row
    expect(search.x).toBeGreaterThan(heading.x + heading.width)
    expect(search.y + search.height / 2).toBeCloseTo(heading.y + heading.height / 2, 0)
    expect(letter.y).toBeGreaterThan(heading.y + heading.height)
    const last = page
      .getByRole("navigation", { name: "Chapters" })
      .getByRole("link", { name: "Reference tables" })
    await last.scrollIntoViewIfNeeded()
    await expect(last).toBeInViewport()
    // only where they start, since their widths change as their fonts arrive
    expect((await boxes()).map(({ y }) => y)).toEqual(before.map(({ y }) => y))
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
