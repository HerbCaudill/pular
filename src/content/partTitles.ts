import type { Chapter } from "./types"

/** The parts of the book, in order, and what each is called; a part with no name has one chapter. */
export const partTitles: [kind: Chapter["kind"], title: string][] = [
  ["introduction", ""],
  ["competence", "Competences"],
  ["text", "Texts"],
  ["reference", ""],
]
