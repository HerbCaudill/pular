import { chapters } from "@/content/chapters"
import { buildSearchIndex } from "./buildSearchIndex"
import type { SearchEntry } from "./types"

/** Everything in the book worth finding, listed the first time someone searches. */
export function searchIndex() {
  return (index ??= buildSearchIndex(chapters))
}

let index: SearchEntry[] | undefined
