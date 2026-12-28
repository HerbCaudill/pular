import { IconCircleCheckFilled, IconCircleXFilled } from "@tabler/icons-react"
import type { AnswerResult } from "@/answers/answerResult"

/** A tick or a cross on a solid disk, right after what the reader wrote. */
export function AnswerMark(
  /** What to show. */
  { mark }: Props,
) {
  if (!mark) return null
  if (mark === "wrong")
    return <IconCircleXFilled aria-label="Not quite" className="book-mark text-destructive" />
  return (
    <IconCircleCheckFilled
      aria-label={mark === "right" ? "Right" : "Right, but for the spelling"}
      className="book-mark text-right-answer"
    />
  )
}

type Props = Pick<AnswerResult, "mark">
