import type { Chapter } from "./types"

/** Every chapter, in the book's order. */
export const chapters: Chapter[] = Object.entries(
  import.meta.glob<Chapter>("../../content/chapters/*.json", { eager: true, import: "default" }),
)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, chapter]) => chapter)
