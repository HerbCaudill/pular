import { sectionTitles } from "./sectionTitles"
import type { Block, BlockOf, Chapter, ContentsGroup } from "./types"

/** What a chapter holds: the book's own "In this chapter", plus its exercises, or else its headings. */
export function chapterOutline(
  /** The chapter. */
  chapter: Chapter,
): ContentsGroup[] {
  if (chapter.contents)
    return [
      ...chapter.contents,
      ...chapter.sections
        .filter(section => section.kind === "exercises")
        .map(section => ({
          head: sectionTitles.exercises,
          items: section.blocks
            .filter(block => block.type === "exercise")
            .map(({ title, id }) => ({ text: title, to: id })),
        })),
    ]
  const items = chapter.sections.flatMap(({ blocks }) => blocks.filter(isTopHeading))
  return items.length > 0
    ? [{ head: "", items: items.map(({ text, id }) => ({ text, to: id })) }]
    : []
}

/** Is this one of a chapter's main headings? */
const isTopHeading = (
  /** A block. */
  block: Block,
): block is BlockOf<"heading"> =>
  block.type === "heading" && block.level !== 4 && block.only !== "print"
