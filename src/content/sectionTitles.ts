import type { Section } from "./types"

/** What each part of a chapter is called; the opening has no title. */
export const sectionTitles: Record<Exclude<Section["kind"], "opening">, string> = {
  vocabulary: "Vocabulary",
  grammar: "Grammar",
  exercises: "Exercises",
}
