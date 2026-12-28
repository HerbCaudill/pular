import { expect, test, type Page } from "@playwright/test"
import { waitForWholeBook } from "./waitForWholeBook"

test("follows the section being read, without adding to the history", async ({ page }) => {
  await open(page, "/greetings")
  await read(page, "greetings/taking-leave")
  await expect(page).toHaveURL("/greetings#taking-leave")
  await read(page, "greetings/polite-words")
  await expect(page).toHaveURL("/greetings#polite-words")

  // the chapter's opening belongs to no section
  await read(page, "greetings/vocabulary")
  await expect(page).toHaveURL("/greetings")
  await page.goBack()
  await expect(page).toHaveURL("about:blank")
})

test("opens the address it arrived at while reading", async ({ page }) => {
  await open(page, "/greetings")
  await read(page, "greetings/taking-leave")
  await expect(page).toHaveURL("/greetings#taking-leave")
  await open(page, page.url())
  await expect(page.locator('[id="greetings/taking-leave"]')).toBeInViewport()
})

test("leaves a search result's address alone until the reader moves", async ({ page }) => {
  await open(page, "/food#at-2-2-0")
  await page.waitForTimeout(SETTLED)
  await expect(page).toHaveURL("/food#at-2-2-0")
  await page.getByRole("main").evaluate(main => (main.scrollTop += 10))
  await expect(page).toHaveURL("/food#the-stative")
})

test.describe("beside the chapter list", () => {
  test.skip(({ isMobile }) => isMobile)

  test("marks the section being read, and keeps it in sight", async ({ page }) => {
    await open(page, "/body")
    await read(page, "body/the-progressive")
    await expect(marked(page)).toHaveText("The progressive")
    await expect(marked(page)).toBeInViewport()
    await expect(chapters(page).locator("[aria-current=page]")).toHaveText(/Body/)
  })

  test("marks the section picked, even a short one, and holds it as the reader stirs", async ({
    page,
  }) => {
    await open(page, "/greetings")
    for (const name of ["Alternatives to “Jam tun”", "Taking leave"]) {
      await chapters(page).getByRole("link", { name }).click()
      await expect(marked(page)).toHaveText(name)
      await page.getByRole("main").evaluate(main => (main.scrollTop += 10))
      await page.waitForTimeout(SETTLED)
      await expect(marked(page)).toHaveText(name)
    }
  })

  test("marks a note in the margin when picked, and the text beside it once read past", async ({
    page,
  }) => {
    await open(page, "/greetings")
    const note = "Living up to your predecessor"
    await chapters(page).getByRole("link", { name: note }).click()
    await expect(marked(page)).toHaveText(note)
    await page.getByRole("main").evaluate(main => (main.scrollTop += 10))
    await page.waitForTimeout(SETTLED)
    await expect(marked(page)).toHaveText(note)
    await expect(page).toHaveURL("/greetings#living-up-to-your-predecessor")

    // the note runs on beside the next exercise, which takes over once the note is behind
    await read(page, "greetings/write-your-own")
    await page.getByRole("main").evaluate(main => (main.scrollTop += 200))
    await expect(marked(page)).toHaveText("Write your own")
  })

  test("marks the one picked of two notes that share a box", async ({ page }) => {
    await open(page, "/greetings")
    for (const name of ["Body language", "The will of God"]) {
      await chapters(page).getByRole("link", { name }).click()
      await expect(marked(page)).toHaveText(name)
    }
  })

  test("marks the section a search result is in", async ({ page }) => {
    await open(page, "/food#at-2-2-0")
    await expect(marked(page)).toHaveText("The stative")
  })
})

/** Go to an address and wait for the whole book and its fonts, which move things about. */
async function open(
  /** The page. */
  page: Page,
  /** Where to go. */
  address: string,
) {
  await page.goto(address)
  await waitForWholeBook(page)
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
}

/** Scroll until something is near the top, as the reader's own scrolling would. */
const read = (
  /** The page. */
  page: Page,
  /** The id of what to read. */
  id: string,
) =>
  page.locator(`[id="${id}"]`).evaluate(element => {
    const main = element.closest("main")!
    main.scrollTop += element.getBoundingClientRect().top - main.getBoundingClientRect().top - 40
  })

/** The chapter list beside the book. */
const chapters = (
  /** The page. */
  page: Page,
) => page.getByRole("navigation", { name: "Chapters" })

/** The section the chapter list marks. */
const marked = (
  /** The page. */
  page: Page,
) => chapters(page).locator("[aria-current=location]")

/** Long enough for the address to have followed any scrolling. */
const SETTLED = 500
