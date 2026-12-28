import { expect, test, type Page } from "@playwright/test"

test("opens a chapter from the contents", async ({ page }) => {
  await page.goto("/")
  await page
    .getByRole("navigation", { name: "Contents" })
    .getByRole("link", { name: "Food", exact: true })
    .click()
  await expect(page.getByRole("heading", { level: 1, name: "Ɓeydu seeɗa!" })).toBeInViewport()
  await expect(page).toHaveURL("/food")
  await expect(page).toHaveTitle("Food – Miɗo waawi Pular!")
})

test("opens a heading from the overview", async ({ page }) => {
  await page.goto("/")
  await page
    .getByRole("table", { name: "Overview" })
    .getByRole("link", { name: "Intensifiers" })
    .click()
  await expect(page).toHaveURL("/food#intensifiers")
  await expect(page.getByRole("heading", { name: "Intensifiers" })).toBeInViewport()
})

test("finds hooked letters from plain ones and leads to the word in its chapter", async ({
  page,
  isMobile,
}) => {
  await page.goto("/")
  await openSearch(page, isMobile)
  await page.getByRole("searchbox").fill("bendugol")
  await expect(page).toHaveURL("/search?q=bendugol")
  await page
    .getByRole("link", { name: /ɓendugol/ })
    .first()
    .click()
  await expect(page).toHaveURL(/\/food#at-/)
  await expect(page.getByRole("main").getByText("ɓendugol").first()).toBeInViewport()
})

test("finds Pular from English", async ({ page, isMobile }) => {
  await page.goto("/")
  await openSearch(page, isMobile)
  await page.getByRole("searchbox").fill("to be hungry")
  await expect(page.getByRole("link", { name: /weelegol/ }).first()).toBeVisible()
})

test("goes back to the place the reader left", async ({ page }) => {
  await page.goto("/food#the-stative")
  await expect(page.getByRole("heading", { name: "The stative", exact: true })).toBeInViewport()
  const link = page
    .getByRole("article", { name: "Food" })
    .getByRole("link", { name: /^Table 1/ })
    .first()
  await link.click()
  await expect(page).toHaveURL(/reference-tables/)
  await expect(page.getByRole("heading", { name: /^Table 1/ })).toBeInViewport()
  await page.goBack()
  await expect(page).toHaveURL("/food#the-stative")
  await expect(link).toBeInViewport()
})

test("keeps the reader's place through a reload", async ({ page }) => {
  await page.goto("/food")
  await page.getByRole("heading", { name: "The stative", exact: true }).scrollIntoViewIfNeeded()
  await page.reload()
  await expect(page.getByRole("heading", { name: "The stative", exact: true })).toBeInViewport()
})

test("shows a footnote beside its marker, without moving the page", async ({ page }) => {
  await page.goto("/greetings")
  const marker = page
    .getByRole("article", { name: "Greetings" })
    .getByRole("button", { name: "Footnote 5" })
  const note = page.getByRole("dialog", { name: "Footnote 5" })
  // The text moves as its fonts arrive, and the page scrolls to keep its place.
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  // Playwright scrolls things about itself if the page is still growing when it clicks
  await expect(page.getByRole("article")).toHaveCount(15)
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  await marker.evaluate(element => element.scrollIntoView({ block: "center" }))
  /** Where the marker is on the screen. */
  const top = async () => Math.round((await marker.boundingBox())!.y)
  const before = await top()

  await marker.click()
  await expect(note).toBeInViewport({ ratio: 0.99 })
  await expect(note).toContainText("because American learners")
  expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1)
  // still where the reader was, not at the note's address
  await expect(page).toHaveURL("/greetings#spelling-and-pronunciation")
  await page.keyboard.press("Escape")
  await expect(note).toBeHidden()

  await marker.press("Enter")
  await expect(note).toBeVisible()
  await page.getByRole("banner").click({ position: { x: 2, y: 2 } })
  await expect(note).toBeHidden()
  expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1)
})

test("offers a way out of an address that leads nowhere", async ({ page }) => {
  await page.goto("/nothing-here")
  await page.getByRole("link", { name: "Go to the contents" }).click()
  await expect(page).toHaveURL("/")
})

test("keeps the header still, and the page no wider than the screen", async ({
  page,
  isMobile,
}) => {
  await page.goto("/travel-directions")
  const header = page.getByRole("banner")
  const content = page.getByRole("main")
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible()
  const before = await header.boundingBox()
  await content.evaluate(element => (element.scrollTop = 1000))
  expect(await content.evaluate(element => element.scrollTop)).toBeGreaterThan(0)
  const after = await header.boundingBox()
  expect(after!.y).toBeCloseTo(before!.y, 0)
  // on a wide screen the header heads the sidebar instead of spanning the page
  if (isMobile) expect(after!.width).toBeCloseTo(page.viewportSize()!.width, 0)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  expect(await content.evaluate(element => element.scrollWidth - element.clientWidth)).toBe(0)
})

test("shows the drawings", async ({ page }) => {
  await page.goto("/food")
  await expect(page.locator('[data-drawing="food-abdul-1"] svg')).toBeVisible()
})

test.describe("on a phone", () => {
  test.skip(({ isMobile }) => !isMobile)

  test("reaches a heading in another chapter from the drawer", async ({ page }) => {
    await page.goto("/food")
    await page.getByRole("button", { name: "Chapters" }).click()
    const drawer = page.getByRole("dialog", { name: "Chapters" })
    await drawer.getByRole("link", { name: "Intensifiers" }).click()
    await expect(drawer).toBeHidden()
    await expect(page.getByRole("heading", { name: "Intensifiers" })).toBeInViewport()
  })

  test("finds the PDFs and the source at the foot of the drawer", async ({ page }) => {
    await page.goto("/food")
    await page.getByRole("button", { name: "Chapters" }).click()
    const drawer = page.getByRole("dialog", { name: "Chapters" })
    for (const name of ["Letter", "A4", "Source on GitHub"])
      await expect(drawer.getByRole("link", { name, exact: true })).toBeInViewport()
  })
})

test.describe("from the keyboard", () => {
  test.skip(({ isMobile }) => isMobile)

  test("searches, opens a result and comes back", async ({ page }) => {
    await page.goto("/greetings")
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible()
    await page.keyboard.press("/")
    await page.keyboard.type("goat")
    await expect(page.getByRole("link", { name: /mbeewa/ }).first()).toBeVisible()
    await page.keyboard.press("ArrowDown")
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/#at-/)
    await page.goBack()
    await expect(page.getByRole("searchbox")).toHaveValue("goat")
    await page.keyboard.press("Escape")
    await expect(page).toHaveURL("/greetings")
  })

  test("moves between chapters and shows the shortcuts", async ({ page }) => {
    await page.goto("/greetings")
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible()
    await page.keyboard.press("ArrowRight")
    await expect(page).toHaveURL("/introductions")
    await page.keyboard.press("?")
    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog", { name: "Keyboard shortcuts" })).toBeHidden()
  })
})

/** Bring out the search box, which a wide screen keeps behind an icon. */
const openSearch = async (
  /** The page they are on. */
  page: Page,
  /** Whether the box is in the header bar already. */
  isMobile: boolean,
) => {
  if (!isMobile) await page.getByRole("button", { name: "Search", exact: true }).click()
}
