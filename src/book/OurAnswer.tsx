import { answerStore } from "@/answers/answerStore"
import type { AnswerResult } from "@/answers/answerResult"
import type { AnswerSlot } from "@/answers/types"
import { cn } from "@/lib/utils"

/** Our answer in pencil, beside the reader's in ink, or a way to see it. */
export function OurAnswer(
  /** What to show. */
  { slot, result: { ours, offer } }: Props,
) {
  if (offer)
    return (
      <button
        type="button"
        onClick={() => answerStore.set(slot.id, { shown: true })}
        className="text-link pointer-events-auto font-sans text-sm underline underline-offset-2"
      >
        Show answer
      </button>
    )
  if (!ours?.text && !ours?.english) return null
  return (
    <span className="book-pencil">
      {ours.text && (
        <span className={cn(slot.language === "english" && "book-hand-english")}>{ours.text}</span>
      )}{" "}
      {ours.english && <span className="book-hand-english">({ours.english})</span>}
    </span>
  )
}

type Props = {
  /** Where the answer is written. */
  slot: AnswerSlot
  /** What there is to show. */
  result: AnswerResult
}
