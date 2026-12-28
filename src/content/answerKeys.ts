import { chapters } from "./chapters"
import type { Exercise, ExerciseKey } from "./types"

/** The answer key: the answers to each chapter's exercises, by the exercise's id. */
export const answerKeys: ReadonlyMap<string, Record<Exercise["id"], ExerciseKey>> = new Map(
  Object.entries(
    import.meta.glob<Record<string, ExerciseKey>>("../../content/answers/*.json", {
      eager: true,
      import: "default",
    }),
  ).map(([file, key]) => {
    // a key's file has the same name as its chapter's, and both are in the book's order
    const chapter = chapters.find(({ id }) => file.endsWith(`-${id}.json`))
    if (!chapter) throw new Error(`No chapter for ${file}`)
    return [chapter.id, key]
  }),
)
