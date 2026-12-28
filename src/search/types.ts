/** Something the search can find. */
export type SearchEntry = {
  /** What it is; results are grouped by this. */
  kind: "word" | "phrase" | "example" | "topic" | "passage"
  /** What it says in Pular, or nothing. */
  pular: string
  /** What it says in English, or nothing. */
  english: string
  /** The chapter it is in. */
  chapterId: string
  /** The id of its element on the chapter's page. */
  anchor: string
  /** The heading it falls under. */
  heading: string
}

/** A half-open range of characters. */
export type Range = [start: number, end: number]
