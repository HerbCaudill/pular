import { expect, test, type Page } from "@playwright/test"

test("keeps the column headings under the app header while the rows scroll", async ({ page }) => {
  const table = await openPronunciation(page)
  await scrollWithin(page, 0.5)
  const main = (await page.getByRole("main").boundingBox())!
  const heading = table.getByRole("columnheader", { name: "English" })
  // the line above the headings tucks under the app header's own
  expect((await heading.boundingBox())!.y).toBeCloseTo(main.y - 1, 0)
  const cell = table.getByRole("cell", { name: "mouse", exact: true })
  expect((await heading.boundingBox())!.x).toBeCloseTo((await cell.boundingBox())!.x, 0)
  await expect(heading).toHaveCSS("border-bottom-style", "double")
  await expect(heading).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
})

test("lets the column headings leave with the end of the table", async ({ page }) => {
  const table = await openPronunciation(page)
  await scrollWithin(page, 1)
  const main = (await page.getByRole("main").boundingBox())!
  const heading = table.getByRole("columnheader", { name: "English" })
  expect((await heading.boundingBox())!.y).toBeLessThan(main.y - 20)
})

test("scrolls no further than asked while the headings are held", async ({ page }) => {
  await openPronunciation(page)
  await scrollWithin(page, 0.3)
  expect(await scrollSteps(page)).toEqual([40, 40, 40, 40])
})

test("scrolls no further than asked after arriving at the heading row", async ({ page }) => {
  const table = await openPronunciation(page)
  const id = await table.getByRole("row").first().getAttribute("id")
  // a new hash alone wouldn't load the page afresh
  await page.goto("about:blank")
  await page.goto(`/${id!.replace("/", "#")}`)
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  await expect(table.getByRole("row").first()).toBeInViewport()
  expect(await scrollSteps(page)).toEqual([40, 40, 40, 40])
})

test("still scrolls sideways when the table is wider than the screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const table = await openPronunciation(page)
  const wrapper = table.locator("..")
  await expect(wrapper).toHaveCSS("overflow-x", "visible")
  // as a reader who has asked for much larger text would see it
  await page.addStyleTag({ content: "html { font-size: 32px }" })
  await expect(wrapper).toHaveCSS("overflow-x", "auto")
  const [shown, needed] = await wrapper.evaluate(node => [node.clientWidth, node.scrollWidth])
  expect(needed).toBeGreaterThan(shown)
})

/** Open the chapter with the long table, once the chapters around it have joined it. */
async function openPronunciation(
  /** The browser page. */
  page: Page,
) {
  await page.goto("/greetings")
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  await expect(chapter(page, "Reference tables")).toBeAttached()
  await page.evaluate(() => document.fonts.ready)
  return chapter(page, "Greetings").getByRole("table").filter({ hasText: "writing systems" })
}

/** A chapter of the book. */
const chapter = (
  /** The browser page. */
  page: Page,
  /** Its topic. */
  name: string,
) => page.getByRole("article", { name, exact: true })

/** Scroll so that the top of the view is this far through the long table; 1 leaves a sliver of it. */
const scrollWithin = (
  /** The browser page. */
  page: Page,
  /** From 0 to 1. */
  fraction: number,
) =>
  chapter(page, "Greetings")
    .getByRole("table")
    .filter({ hasText: "writing systems" })
    .evaluate((table, fraction) => {
      const main = table.closest("main")!
      const { top, height } = table.getBoundingClientRect()
      const into = Math.min(height * fraction, height - 30)
      main.scrollTop += top - main.getBoundingClientRect().top + into
    }, fraction)

/** Scroll down a few times and report how far the page went each time. */
const scrollSteps = (
  /** The browser page. */
  page: Page,
) =>
  page.getByRole("main").evaluate(async main => {
    const painted = () =>
      new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)))
    await painted()
    const moved: number[] = []
    for (let step = 0; step < 4; step++) {
      const before = main.scrollTop
      main.scrollTop += 40
      await painted()
      await painted()
      moved.push(Math.round(main.scrollTop - before))
    }
    return moved
  })
