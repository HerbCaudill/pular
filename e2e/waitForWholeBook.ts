import { expect, type Page } from "@playwright/test"
import { readdirSync } from "node:fs"

/**
 * Wait until every part of the book has joined the one that was opened. It counts the parts, since
 * looking for something in them by its role makes WebKit work through the whole book each time, and
 * that holds up the parts still to come.
 */
export const waitForWholeBook = (
  /** The page. */
  page: Page,
) => expect(page.locator("main [data-address]")).toHaveCount(PARTS, { timeout: 15_000 })

/** The cover and overview, which are one part, and the chapters. */
const PARTS = 1 + readdirSync("content/chapters").length
