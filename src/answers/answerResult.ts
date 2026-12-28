import { judgeAnswer } from "./judgeAnswer"
import type { AnswerSlot, SavedAnswer } from "./types"
import { verdictOn } from "./verdictOn"

/** What to show beside an answer: how the reader did, and ours if they asked for it or need it. */
export function answerResult(
  /** Where it is written. */
  slot: AnswerSlot,
  /** What is written there. */
  saved: SavedAnswer,
): AnswerResult {
  const { answer, mode } = slot
  if (!answer) return {}
  const verdict = verdictOn(slot, saved)
  const ours = { text: answer.accept[0], english: answer.english }
  if (verdict === "right") return { mark: "right", ours: { english: answer.english } }
  if (verdict === "spelling") {
    // the wording to show is the one the reader meant
    const meant = answer.accept.find(
      wording => judgeAnswer(saved.text, { accept: [wording] }) === "spelling",
    )
    return { mark: "spelling", ours: { ...ours, ...(meant && { text: meant }) } }
  }
  // where other wordings are possible, only the reader can say whether theirs will do
  const mark = verdict && mode === "exact" ? "wrong" : undefined
  if (saved.shown || (verdict && mode === "compare")) return { mark, ours }
  return { mark, offer: Boolean(verdict) }
}

/** What to show beside an answer. */
export type AnswerResult = {
  /** Whether it is right, right but for its special letters, or wrong. */
  mark?: "right" | "spelling" | "wrong"
  /** Our answer and what it means, or only what it means if the reader has the rest. */
  ours?: { text?: string; english?: string }
  /** Whether to offer to show ours. */
  offer?: boolean
}
