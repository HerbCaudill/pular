import { foldText } from "./foldText"

/** The words someone is looking for, folded. The “to” of an English verb is dropped, since the book lists verbs without it. */
export function queryWords(
  /** What someone typed. */
  query: string,
) {
  const words = foldText(query).split(" ").filter(Boolean)
  return words.length > 1 && words[0] === "to" ? words.slice(1) : words
}
