import { foldCharacter } from "./foldCharacter"
import { matchRanges } from "./matchRanges"
import { queryWords } from "./queryWords"
import type { Range } from "./types"

/** The parts of a text that match a query, in order and without overlaps. */
export function highlightRanges(
  /** The text as it is shown. */
  text: string,
  /** What someone typed. */
  query: string,
): Range[] {
  // Folding can drop characters, so remember which one each folded letter came from.
  const origins: number[] = []
  let folded = ""
  for (let index = 0; index < text.length; index++) {
    for (const letter of foldCharacter(text[index])) {
      folded += letter
      origins.push(index)
    }
  }
  return queryWords(query)
    .flatMap(word => matchRanges(folded, word))
    .map(([start, end]): Range => [origins[start], origins[end - 1] + 1])
    .sort(([a], [b]) => a - b)
    .reduce<Range[]>((merged, [start, end]) => {
      const last = merged.at(-1)
      if (last && start <= last[1]) last[1] = Math.max(last[1], end)
      else merged.push([start, end])
      return merged
    }, [])
}
