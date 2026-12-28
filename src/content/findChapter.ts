import { chapters } from "./chapters"

/** The chapter at an address, if there is one. */
export function findChapter(
  /** Such as `food`. */
  id: string,
) {
  return chapters.find(chapter => chapter.id === id)
}
