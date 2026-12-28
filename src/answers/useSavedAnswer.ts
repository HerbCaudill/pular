import { useSyncExternalStore } from "react"
import { answerStore } from "./answerStore"

/** What the reader has written in one place, kept up to date. */
export function useSavedAnswer(
  /** Its slot's id. */
  id: string,
) {
  return useSyncExternalStore(answerStore.subscribe, () => answerStore.get(id))
}
