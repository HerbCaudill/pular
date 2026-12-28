import { judgeAnswer } from "./judgeAnswer"
import type { AnswerSlot, SavedAnswer } from "./types"

/** How the reader's answer compares with ours, if it is finished and there is a right answer. */
export function verdictOn(
  /** Where it is written. */
  { mode, answer }: AnswerSlot,
  /** What is written there. */
  { text, checked }: SavedAnswer,
) {
  if (!answer || !checked || !text.trim() || mode === "example") return undefined
  return judgeAnswer(text, answer)
}
