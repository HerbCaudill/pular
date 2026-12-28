import type { ReactNode } from "react"
import { highlightRanges } from "./highlightRanges"

/** Text with the parts that match a query marked. */
export function Highlighted(
  /** What to show. */
  { text, query }: Props,
) {
  const parts: ReactNode[] = []
  let from = 0
  for (const [start, end] of highlightRanges(text, query)) {
    parts.push(text.slice(from, start), <mark key={start}>{text.slice(start, end)}</mark>)
    from = end
  }
  return [...parts, text.slice(from)]
}

type Props = {
  /** What it says. */
  text: string
  /** What someone typed. */
  query: string
}
