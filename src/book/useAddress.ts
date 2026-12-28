import { use } from "react"
import { ChapterContext } from "./ChapterContext"

/** Make element ids such as `food/the-stative`, since several chapters can have the same anchor. */
export function useAddress() {
  const chapter = use(ChapterContext)
  if (!chapter) throw new Error("Only a chapter's own text has addresses")
  return (
    /** Where it is in the chapter, such as `the-stative`. */
    anchor: string,
  ) => `${chapter.id}/${anchor}`
}
