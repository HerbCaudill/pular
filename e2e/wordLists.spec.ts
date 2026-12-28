import { expect, test, type Locator, type Page } from "@playwright/test"
import { readdirSync } from "node:fs"

test("starts the translations a short way after the longest word", async ({ page }) => {
  for (const [path, chapter, heading] of shortLists) {
    await page.goto(path)
    const list = listUnder(page, chapter, heading)
    const rows = await measure(list)
    const gap = Math.min(...rows.map(row => row.gap))
    expect(gap, heading).toBeGreaterThanOrEqual(12)
    // a list may leave room for a longer word in another list under its heading
    expect(gap, heading).toBeLessThanOrEqual(64)
  }
})

test("lines the translations up, clear of the words, in every list", async ({ page }) => {
  await page.goto("/")
  await expect(page.getByRole("article")).toHaveCount(chapterCount, { timeout: 30_000 })
  const lists = await page.locator("article dl").evaluateAll(lists =>
    lists
      .filter(list => list.querySelector("dt + dd"))
      .map(list => {
        const rows = [...list.children].map(row => {
          const word = row.querySelector("dt")!.getBoundingClientRect()
          const meaning = row.querySelector("dd")!.getBoundingClientRect()
          const line = parseFloat(getComputedStyle(row.querySelector("dd")!).lineHeight)
          const wraps = meaning.height > line * 1.5
          return { word, meaning, wraps, start: meaning.left - row.getBoundingClientRect().left }
        })
        return {
          name: list.textContent!.slice(0, 40),
          // phrases sit above their translations, so only lists set side by side count
          beside: rows[0].meaning.top < rows[0].word.bottom - 5,
          starts: new Set(rows.map(row => Math.round(row.start))).size,
          overlaps: rows.filter(row => row.meaning.left < row.word.right).length,
          squeezed: rows.filter(row => row.wraps && row.meaning.width < 90).length,
        }
      })
      .filter(list => list.beside),
  )
  expect(lists.length).toBeGreaterThan(30)
  for (const { name, starts, overlaps, squeezed } of lists) {
    expect(starts, name).toBe(1)
    expect(overlaps, name).toBe(0)
    expect(squeezed, name).toBe(0)
  }
})

test("lines up the translations of lists under the same heading", async ({ page }) => {
  for (const [path, chapter, heading, words] of listsTogether) {
    await page.goto(path)
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    const starts = await page
      .getByRole("article", { name: chapter, exact: true })
      .locator("dl > div")
      .evaluateAll(
        (rows, words) =>
          rows
            .filter(row => words.includes(row.querySelector("dt")!.textContent!))
            .map(row => Math.round(row.querySelector("dd")!.getBoundingClientRect().left)),
        [...words],
      )
    expect(starts, heading).toHaveLength(2)
    expect(starts[1], heading).toBe(starts[0])
  }
})

test("wraps one very long phrase rather than moving every translation away", async ({ page }) => {
  await page.goto("/shopping")
  const list = listUnder(page, "Shopping", "Numbers over 100")
  const { width, start, meaning } = await list.evaluate(list => {
    const row = list.firstElementChild!.getBoundingClientRect()
    const meaning = list.querySelector("dd")!.getBoundingClientRect()
    return { width: row.width, start: meaning.left - row.left, meaning: meaning.width }
  })
  expect(start).toBeLessThanOrEqual(width * 0.46)
  expect(meaning).toBeGreaterThan(90)
})

test("sets the columns of a list with plurals close together", async ({ page }) => {
  await page.goto("/introductions")
  const table = page
    .getByRole("article", { name: "Introductions", exact: true })
    .getByRole("table")
    .first()
  const gaps = await table.evaluate(table => {
    const rows = [...(table as HTMLTableElement).rows]
    return [1, 2].map(column =>
      Math.min(
        ...rows.map(row => {
          const text = document.createRange()
          text.selectNodeContents(row.cells[column - 1])
          const end = Math.max(...[...text.getClientRects()].map(rect => rect.right))
          return row.cells[column].getBoundingClientRect().left - end
        }),
      ),
    )
  })
  for (const gap of gaps) expect(gap).toBeLessThanOrEqual(56)
})

/** How far each translation in a list starts after its word. */
const measure = (
  /** The list. */
  list: Locator,
) =>
  list.evaluate(list =>
    [...list.children].map(row => {
      const text = document.createRange()
      text.selectNodeContents(row.querySelector("dt")!)
      const end = Math.max(...[...text.getClientRects()].map(rect => rect.right))
      return { gap: row.querySelector("dd")!.getBoundingClientRect().left - end }
    }),
  )

/** The first word list after a heading. */
const listUnder = (
  /** The page. */
  page: Page,
  /** The chapter's topic. */
  chapter: string,
  /** The heading's text. */
  heading: string,
) =>
  page
    .getByRole("article", { name: chapter, exact: true })
    .getByRole("heading", { name: heading })
    .locator("xpath=following-sibling::*[.//dl or self::dl][1]/descendant-or-self::dl")
    .first()

const shortLists = [
  ["/greetings", "Greetings", "Alternatives to “Jam tun”"],
  ["/greetings", "Greetings", "Polite words"],
  ["/family", "Family", "Numbers (up to 99)"],
  ["/food", "Food", "Some adjectives and adverbs"],
] as const

/** The first word of each of two lists. */
const listsTogether = [
  ["/family", "Family", "Numbers (up to 99)", ["Amerikenɓe tato", "Amerikenɓe njelo"]],
  ["/travel-directions", "Travel & directions", "Places", ["buruure nden", "farmasii on"]],
  ["/travel-directions", "Travel & directions", "At the taxi park", ["paasi", "wayaasugol"]],
] as const

const chapterCount = readdirSync("content/chapters").filter(file => file.endsWith(".json")).length
