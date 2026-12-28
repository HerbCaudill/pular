import type { Chapter } from "./types"

/** The parts of the book, in order, and what each is called; the introduction stands alone. */
export const partTitles: [kind: Chapter["kind"], title: string][] = [
  ["introduction", ""],
  ["competence", "Competences"],
  ["text", "Texts"],
  ["reference", "Reference"],
]
