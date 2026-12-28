import { answerResult } from "@/answers/answerResult"
import type { AnswerSlot } from "@/answers/types"
import { useAnswerField } from "@/answers/useAnswerField"
import { cn } from "@/lib/utils"
import { AnswerMark } from "./AnswerMark"
import { OurAnswer } from "./OurAnswer"

/**
 * Dotted lines for the reader to write on, which grow with what they write. How they did comes right
 * after it, and our answer at the end of the line, or on the next if there is no room.
 */
export function AnswerField(
  /** What to show. */
  { slot }: Props,
) {
  const { saved, props } = useAnswerField(slot)
  const result = answerResult(slot, saved)
  // an example with lines to itself starts at the left, as the reader would
  const severalLines = result.ours?.text?.includes("\n") || (slot.lines > 1 && !saved.text)
  const hand = slot.language === "english" && "book-hand-english"
  return (
    <span data-answer-box className="block">
      <span className="book-field font-hand" style={{ minHeight: `${slot.lines * LINE}rem` }}>
        <textarea {...props} rows={1} className={cn(hand)} />
        <span
          role={result.mark || result.ours ? "status" : undefined}
          className="book-field-flow"
          data-several-lines={severalLines || undefined}
        >
          {/* the field takes its height from a copy of the text, since it has none of its own */}
          <span className="book-field-copy">
            <span aria-hidden className={cn("invisible", hand)}>
              {saved.text}
              {"\u200b"}
            </span>
            <AnswerMark mark={result.mark} />
          </span>
          <OurAnswer slot={slot} result={result} />
        </span>
      </span>
    </span>
  )
}

/** The height of a line, as `--field-line` in book.css has it. */
const LINE = 2.25

type Props = {
  /** The place to write. */
  slot: AnswerSlot
}
