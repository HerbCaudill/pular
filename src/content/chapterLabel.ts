import type { Chapter } from "./types"

/** What a chapter is called by number, such as "Competence 5", if it has one. */
export function chapterLabel(
  /** The chapter. */
  { kind, number }: Chapter,
) {
  return number ? `${kind === "text" ? "Text" : "Competence"} ${number}` : ""
}
