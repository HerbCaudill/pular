import type { Range } from "./types"

/** Where one folded word of a query matches some folded text: beginnings of words, or else middles. */
export function matchRanges(
  /** Folded text to look in. */
  text: string,
  /** A single folded word. */
  word: string,
): Range[] {
  const found: Range[] = []
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + word.length))
    found.push([at, at + word.length])
  const beginnings = found.filter(([start]) => start === 0 || text[start - 1] === " ")
  if (beginnings.length > 0) return beginnings
  return word.length >= SHORTEST_MIDDLE ? found : []
}

/** Shorter words than this would match the middle of nearly everything. */
const SHORTEST_MIDDLE = 3
