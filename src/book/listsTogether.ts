import type { Block, BlockOf } from "@/content/types"

/** The lists of words and meanings that share a heading with one of them, itself included. */
export function listsTogether(
  /** The blocks of a section. */
  blocks: Block[],
  /** Which of them is the list. */
  index: number,
): BlockOf<"vocab">[] {
  const start = blocks.slice(0, index).findLastIndex(isHeading) + 1
  const next = blocks.findIndex((block, at) => at > index && isHeading(block))
  return blocks.slice(start, next < 0 ? undefined : next).filter(isPaired)
}

const isHeading = (
  /** Any block. */
  block: Block,
) => block.type === "heading"

/** Is this a list of words beside their meanings, with no plurals between? */
const isPaired = (
  /** Any block. */
  block: Block,
): block is BlockOf<"vocab"> => block.type === "vocab" && block.columns.length !== 3
