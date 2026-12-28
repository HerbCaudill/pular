import { highlightRanges } from "./highlightRanges"

/** The part of a long text around the first thing that matches a query. */
export function snippet(
  /** The whole text. */
  text: string,
  /** What someone typed. */
  query: string,
) {
  if (text.length <= LENGTH) return text
  const first = highlightRanges(text, query)[0]?.[0] ?? 0
  const start = first < LEAD * 1.5 ? 0 : text.lastIndexOf(" ", first - LEAD) + 1
  const end = start + LENGTH >= text.length ? text.length : text.lastIndexOf(" ", start + LENGTH)
  return `${start > 0 ? "… " : ""}${text.slice(start, end)}${end < text.length ? " …" : ""}`
}

/** About how much to show. */
const LENGTH = 220

/** About how much of that comes before the match. */
const LEAD = 70
