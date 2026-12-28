import { foldText } from "./foldText"
import { matchRanges } from "./matchRanges"
import { queryWords } from "./queryWords"
import type { SearchEntry } from "./types"

/** Every entry that contains all the words of a query, best matches first. */
export function searchEntries(
  /** What to look through. */
  entries: SearchEntry[],
  /** What someone typed. */
  query: string,
) {
  const words = queryWords(query)
  if (words.length === 0) return []
  const typed = query.trim().toLowerCase()
  return entries
    .map(entry => ({ entry, score: scoreEntry(entry, words, typed) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ entry }) => entry)
}

/** How well an entry matches; zero when a word is missing. */
const scoreEntry = (
  /** The entry. */
  entry: SearchEntry,
  /** The folded words of the query. */
  words: string[],
  /** The query with its hooks and accents. */
  typed: string,
) => {
  const fields = foldFields(entry)
  let score = 0
  for (const word of words) {
    const best = Math.max(...fields.map(field => scoreWord(field, word)))
    if (best === 0) return 0
    score += best
  }
  const phrase = words.join(" ")
  if (fields.includes(phrase)) score += 40
  else if (fields.some(field => field.startsWith(phrase))) score += 10
  if (`${entry.pular} ${entry.english}`.toLowerCase().includes(typed)) score += 5
  // among equals, the shorter entry says it more directly
  return score + 5 / (1 + fields.join("").length / 20)
}

/** Whole words beat beginnings of words, which beat middles. */
const scoreWord = (
  /** Folded text. */
  field: string,
  /** One folded word of the query. */
  word: string,
) => {
  const ranges = matchRanges(field, word)
  if (ranges.length === 0) return 0
  const whole = ranges.some(([, end]) => end === field.length || field[end] === " ")
  const beginning = ranges[0][0] === 0 || field[ranges[0][0] - 1] === " "
  if (!beginning) return 2
  return whole ? 20 : 10
}

/** An entry's folded text, worked out once. */
const foldFields = (
  /** The entry. */
  entry: SearchEntry,
) => {
  const known = folded.get(entry)
  if (known) return known
  const fields = [entry.pular, entry.english].map(field =>
    foldText(field).replace(/ +/g, " ").trim(),
  )
  folded.set(entry, fields)
  return fields
}

const folded = new WeakMap<SearchEntry, string[]>()
