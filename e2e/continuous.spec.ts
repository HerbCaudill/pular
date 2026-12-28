import { expect, test, type Page } from "@playwright/test"

test("reads on from one chapter into the next, through the whole book", async ({ page }) => {
  await page.goto("/introduction")
  await expect(chapter(page, "Reference tables")).toBeAttached()
  const visited: string[] = []
  for (const name of names) {
    // a screen at a time from the heading, as a reader's scrolling would arrive there
    await chapter(page, name).evaluate(element => {
      const main = element.closest("main")!
      main.scrollTop += element.getBoundingClientRect().top - main.getBoundingClientRect().top + 50
    })
    await expect(page).toHaveTitle(`${name} – Miɗo waawi Pular!`)
    visited.push(new URL(page.url()).pathname)
  }
  expect(new Set(visited).size).toBe(names.length)
  expect(visited.slice(0, 3)).toEqual(["/introduction", "/greetings", "/introductions"])
  await page.goBack()
  await expect(page).toHaveURL("about:blank")
})

test("leaves much more room between chapters than between sections", async ({ page, isMobile }) => {
  await page.goto("/greetings")
  await expect(chapter(page, "Reference tables")).toBeAttached({ timeout: 30_000 })
  const spaces = await page.getByRole("article").evaluateAll(articles =>
    articles.map(article => ({
      above:
        article.querySelector("header")!.getBoundingClientRect().top -
        article.getBoundingClientRect().top,
      below:
        article.getBoundingClientRect().bottom -
        article.lastElementChild!.getBoundingClientRect().bottom,
    })),
  )
  expect(spaces.length).toBe(names.length)
  for (const { above, below } of spaces) {
    expect(above).toBeGreaterThanOrEqual(isMobile ? 64 : 96)
    expect(below).toBeGreaterThanOrEqual(isMobile ? 96 : 144)
  }
})

test("reads on from the cover through the overview into the introduction, and back", async ({
  page,
}) => {
  await page.goto("/")
  const introduction = chapter(page, "Introduction")
  await expect(introduction).toBeAttached()
  await page.getByRole("table", { name: "Overview" }).evaluate(element => {
    element.scrollIntoView({ block: "end" })
  })
  await expect(page).toHaveURL("/")
  await introduction.evaluate(element => element.scrollIntoView())
  await expect(page).toHaveURL("/introduction")
  await expect(introduction.getByRole("heading", { level: 1 })).toBeInViewport()
  await introduction.getByRole("figure").scrollIntoViewIfNeeded()
  await expect(introduction.locator("[data-drawing] svg")).toBeVisible()

  await page.getByRole("main").evaluate(element => (element.scrollTop = 0))
  await expect(page).toHaveURL("/")
  await expect(page).toHaveTitle("Miɗo waawi Pular!")
})

test("opens the introduction at its own address, below the cover and overview", async ({
  page,
}) => {
  await page.goto("/introduction")
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  await expect(page).toHaveURL("/introduction")
  const main = (await page.getByRole("main").boundingBox())!
  const introduction = (await chapter(page, "Introduction").boundingBox())!
  expect(Math.abs(introduction.y - main.y)).toBeLessThan(ROUNDING)
})

test("adds the chapters before the one opened without moving the text", async ({ page }) => {
  await page.addInitScript(() => {
    const tops: number[] = []
    Object.assign(window, { tops })
    const measure = () => {
      const heading = document.getElementById("food/the-stative")!
      tops.push(heading.getBoundingClientRect().top)
    }
    // Observers report in the order they were made, just before each paint. A new one every frame is
    // always the last, even after React's strict mode has made the app's own observer again.
    let last: ResizeObserver | undefined
    const watch = () => {
      last?.disconnect()
      if (document.getElementById("food/the-stative")) {
        last = new ResizeObserver(measure)
        last.observe(document.documentElement)
      }
      requestAnimationFrame(watch)
    }
    requestAnimationFrame(watch)
  })
  await page.goto("/food#the-stative")
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  await expect(page).toHaveURL("/food#the-stative")
  const heading = page.getByRole("heading", { name: "The stative", exact: true })
  await expect(heading).toBeInViewport()
  const tops = await page.evaluate(() => (window as unknown as { tops: number[] }).tops)
  expect(tops.length).toBeGreaterThan(5)
  expect(Math.max(...tops) - Math.min(...tops)).toBeLessThan(ROUNDING)

  await chapter(page, "Food").evaluate(element => {
    const main = element.closest("main")!
    main.scrollTop += element.getBoundingClientRect().top - main.clientHeight
  })
  await expect(page).toHaveURL("/places-things#youre-the-patron")
})

test("keeps the reader's place when the text is set to another width", async ({ page }) => {
  await page.goto("/ceremonies#gooto")
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  await page.getByRole("main").evaluate(element => (element.scrollTop += 40))
  const { width, height } = page.viewportSize()!
  await page.setViewportSize({ width: Math.round(width * 0.8), height })
  await expect(
    page.locator('[id="ceremonies/gooto"]').locator("xpath=following::*[1]"),
  ).toBeInViewport()
  await expect(page).toHaveURL(/\/ceremonies/)
})

test("keeps the reader's place when the text changes width just after a reload", async ({
  page,
}) => {
  await page.goto("/ceremonies#gooto")
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  await page.getByRole("main").evaluate(element => (element.scrollTop += 40))
  await page.reload()
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const { width, height } = page.viewportSize()!
  await page.setViewportSize({ width: Math.round(width * 0.8), height })
  await expect(
    page.locator('[id="ceremonies/gooto"]').locator("xpath=following::*[1]"),
  ).toBeInViewport()
})

test("tells apart the notes of different chapters", async ({ page }) => {
  await page.goto("/family#fn-1")
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  const marker = chapter(page, "Family").getByRole("button", { name: "Footnote 1" })
  await expect(marker).toBeInViewport()
  await marker.click()
  await expect(page.getByRole("dialog", { name: "Footnote 1" })).toContainText("counting form")
})

test("comes back to the chapter being read, not the one first opened", async ({ page }) => {
  await page.goto("/greetings")
  await expect(chapter(page, "Reference tables")).toBeAttached()
  await chapter(page, "Family").evaluate(element => {
    const main = element.closest("main")!
    main.scrollTop += element.getBoundingClientRect().top - main.getBoundingClientRect().top + 900
  })
  await expect(page).toHaveURL("/family")
  /** Where the chapter is on the screen. */
  const top = async () => (await chapter(page, "Family").boundingBox())!.y
  const read = await top()

  // the place is put back before the fonts arrive and change the length of every paragraph
  await page.route("**/*.woff2", async route => {
    await new Promise(resolve => setTimeout(resolve, 500))
    await route.continue()
  })
  await page.reload()
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const reloaded = await top()
  expect(Math.abs(reloaded - read)).toBeLessThan(ROUNDING)

  // a wide screen keeps the box behind an icon until "/" brings it out
  await page.keyboard.press("/")
  await page.getByRole("searchbox").fill("goat")
  await expect(page).toHaveURL(/search/)
  await page.goBack()
  await expect(page).toHaveURL("/family")
  await expect(page.getByRole("table", { name: "Overview" })).toBeAttached()
  expect(Math.abs((await top()) - reloaded)).toBeLessThan(ROUNDING)
})

test.describe("beside the chapter list", () => {
  test.skip(({ isMobile }) => isMobile)

  test("marks the chapter being read, and goes to the one picked", async ({ page }) => {
    await page.goto("/food")
    const list = page.getByRole("navigation", { name: "Chapters" })
    const current = list.locator("[aria-current=page]")
    await expect(current).toHaveText(/Food/)
    await page.getByRole("main").hover()
    await expect(async () => {
      await page.mouse.wheel(0, 3000)
      await expect(current).toHaveText(/Body/, { timeout: 100 })
    }).toPass()
    await list.getByRole("link", { name: /Oral history/ }).click()
    await expect(chapter(page, "Oral history").getByRole("heading", { level: 1 })).toBeInViewport()
    await expect(current).toHaveText(/Oral history/)
    await expect(current).toBeInViewport()
  })
})

/** A chapter, by its topic. */
const chapter = (
  /** The page. */
  page: Page,
  /** The topic. */
  name: string,
) => page.getByRole("article", { name, exact: true })

/** Scroll positions are whole pixels but text positions are not, so a place can be off by a rounding or two. */
const ROUNDING = 1.5

const names = [
  "Introduction",
  "Greetings",
  "Introductions",
  "Family",
  "Places & things",
  "Food",
  "Body",
  "Shopping",
  "Travel & directions",
  "Daily activities",
  "Ceremonies",
  "Fable",
  "Useful advice",
  "Oral history",
  "Reference tables",
]
