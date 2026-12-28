/** Where the reader is. */
export type Route = {
  /** The path, such as `/food`. */
  path: string
  /** What is being searched for, when on the search page. */
  query: string
  /** The element to show, without its `#`. */
  hash: string
  /** Identifies this visit, so its scroll position can be restored on the way back. */
  visit: string
  /** Counts the times the reader was taken somewhere; reading on into another part of the book leaves it alone. */
  arrival: number
}
