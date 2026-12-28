import { answerResult } from "@/answers/answerResult"
import type { AnswerSlot } from "@/answers/types"
import { useAnswerField } from "@/answers/useAnswerField"
import { cn } from "@/lib/utils"
import { AnswerMark } from "./AnswerMark"
import { OurAnswer } from "./OurAnswer"

/**
 * A short gap for the reader to fill in, in a sentence or beside a matching list. It widens if they
 * need more room, and how they did and our answer go in it too.
 */
export function AnswerBlank(
  /** What to show. */
  { slot, width, matching = false }: Props,
) {
  const { saved, props } = useAnswerField(slot, matching)
  const { offer, ...result } = answerResult(slot, saved)
  return (
    <span
      data-answer-box
      className={cn("book-answer-line book-blank", matching && "book-blank-matching font-hand")}
    >
      {width && <span className="book-blank-width" style={{ width }} />}
      {/* pressing anywhere in the gap goes to the field, which is only as wide as what is in it */}
      <label
        role={result.mark || result.ours ? "status" : undefined}
        className={cn("book-blank-flow", !matching && "book-hand")}
      >
        <span
          className={cn("book-blank-field", slot.language === "english" && "book-hand-english")}
        >
          <span aria-hidden className="invisible">
            {saved.text || "\u00a0"}
          </span>
          {/* no keyboard comes up on a phone for a match, where tapping an answer is easier */}
          <input {...props} inputMode={matching ? "none" : undefined} />
        </span>
        <AnswerMark mark={result.mark} />
        <OurAnswer slot={slot} result={matching ? result : { ...result, offer }} />
      </label>
    </span>
  )
}

type Props = {
  /** The place to write. */
  slot: AnswerSlot
  /** How wide the gap is, as CSS has it, if it isn't as wide as its column. */
  width?: string
  /** Whether it takes the letter of a matching list. */
  matching?: boolean
}
