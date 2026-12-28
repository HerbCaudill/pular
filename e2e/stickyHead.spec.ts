import { expect, test, type Locator, type Page } from "@playwright/test"
import sharp from "sharp"

/** How far below the top of the view held headings stop, in pixels. */
const GAP = 8

test("keeps the column headings just below the top while the rows scroll", async ({ page }) => {
  const table = await openPronunciation(page)
  await scrollWithin(page, 0.5)
  const main = (await page.getByRole("main").boundingBox())!
  const heading = table.getByRole("columnheader", { name: "English" })
  expect((await heading.boundingBox())!.y).toBeCloseTo(main.y + GAP, 0)
  const cell = table.getByRole("cell", { name: "mouse", exact: true })
  expect((await heading.boundingBox())!.x).toBeCloseTo((await cell.boundingBox())!.x, 0)
  await expect(heading).toHaveCSS("border-bottom-style", "double")
  await expect(heading).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)")
})

test("shows no rows above the held headings", async ({ page }) => {
  const table = await openPronunciation(page)
  await scrollWithin(page, 0.5)
  await expectGapBlank(table)
})

test("lets the column headings leave with the end of the table", async ({ page }) => {
  const table = await openPronunciation(page)
  await scrollWithin(page, 1)
  const main = (await page.getByRole("main").boundingBox())!
  const heading = table.getByRole("columnheader", { name: "English" })
  expect((await heading.boundingBox())!.y).toBeLessThan(main.y - 10)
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
  // the headings stay, though the table now has its own scroller
  await scrollWithin(page, 0.5)
  await expectHeld(table)
  await expectGapBlank(table)
})

test("holds the headings of every reference table while its rows scroll", async ({ page }) => {
  const tables = await openReferenceTables(page)
  await expect(tables).toHaveCount(9)
  for (const table of await tables.all()) {
    await scrollInto(table, 0.5)
    await expectHeld(table)
  }
})

test("keeps a wide table's headings over their columns as it scrolls sideways", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 })
  const table = (await openReferenceTables(page)).filter({ hasText: "Aliative" })
  await scrollInto(table, 0.5)
  await table.locator("..").evaluate(node => (node.scrollLeft = 200))
  await expectHeld(table)
  await expectGapBlank(table)
  const heading = table.getByRole("columnheader", { name: "Possessive" })
  const cell = table.getByRole("cell", { name: "makko", exact: true }).first()
  expect((await heading.boundingBox())!.x).toBeCloseTo((await cell.boundingBox())!.x, 0)
  expect(await scrollSteps(page)).toEqual([40, 40, 40, 40])
})

test("keeps both rows of a two-row heading together", async ({ page }) => {
  const table = (await openReferenceTables(page)).filter({ hasText: "Possessive" }).first()
  await scrollInto(table, 0.6)
  const main = (await page.getByRole("main").boundingBox())!
  const upper = (await table.getByRole("columnheader", { name: "Subject" }).boundingBox())!
  const lower = (await table.getByRole("columnheader", { name: "Stative" }).boundingBox())!
  expect(upper.y).toBeCloseTo(main.y + GAP, 0)
  expect(lower.y).toBeCloseTo(upper.y + upper.height, 0)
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

/** Open the reference tables, once the chapters before them have joined, and find their tables. */
async function openReferenceTables(
  /** The browser page. */
  page: Page,
) {
  await page.goto("/reference-tables")
  await expect(chapter(page, "Introduction")).toBeAttached()
  await page.evaluate(() => document.fonts.ready)
  return chapter(page, "Reference tables").getByRole("table")
}

/** Is the table's first column heading held just below the top of the view? */
const expectHeld = (
  /** A table that is scrolled part way. */
  table: Locator,
) =>
  expect
    .poll(() =>
      table.evaluate(node => {
        const heading = node.querySelector("th, td")!
        const main = node.closest("main")!
        return Math.round(heading.getBoundingClientRect().top - main.getBoundingClientRect().top)
      }),
    )
    .toBe(GAP)

/** Is the gap above the headings blank, all the way across the table? */
const expectGapBlank = async (
  /** A table that is scrolled part way. */
  table: Locator,
) => {
  const page = table.page()
  const main = (await page.getByRole("main").boundingBox())!
  const box = (await table.locator("..").boundingBox())!
  const { width } = (await table.boundingBox())!
  // a pixel inside the gap, so that the lines on either side of it can't bleed in
  const clip = { x: box.x, y: main.y + 1, width: Math.min(box.width, width), height: GAP - 2 }
  const image = await page.screenshot({ clip })
  const { channels } = await sharp(image).stats()
  expect(channels.slice(0, 3).map(({ min }) => min)).toEqual([255, 255, 255])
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
  scrollInto(
    chapter(page, "Greetings").getByRole("table").filter({ hasText: "writing systems" }),
    fraction,
  )

/** Scroll so that the top of the view is this far through a table. */
const scrollInto = (
  /** The table. */
  table: Locator,
  /** From 0 to 1. */
  fraction: number,
) =>
  table.evaluate((table, fraction) => {
    const main = table.closest("main")!
    const { top, height } = table.getBoundingClientRect()
    // stopping short of the end, so that the table is still in view
    const into = Math.min(height * fraction, height - 10)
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
