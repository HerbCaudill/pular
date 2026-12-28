import { markupText } from "@/markup/markupText"
import { chapters } from "./chapters"
import type { Block } from "./types"

/** The plain title at each address a cross-reference can point to, such as `food/the-stative`. */
export const targetTitles: ReadonlyMap<string, string> = new Map(
  chapters.flatMap(chapter => [
    [chapter.id, markupText(chapter.topic)] as const,
    ...titlesIn(chapter.sections.flatMap(section => section.blocks)).map(
      ([id, title]) => [`${chapter.id}/${id}`, title] as const,
    ),
  ]),
)

/** The headings among some blocks, including the ones inside notes and exercises. */
function titlesIn(
  /** A chapter's blocks. */
  blocks: Block[],
): [string, string][] {
  return blocks.flatMap(block => {
    if (block.type === "heading") return [[block.id, markupText(block.text)] as [string, string]]
    if (block.type === "note") return titlesIn(block.blocks)
    if (block.type !== "exercise") return []
    return [[block.id, markupText(block.title)] as [string, string], ...titlesIn(block.blocks)]
  })
}
