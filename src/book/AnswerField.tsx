import type { AnswerSlot } from "@/answers/types"
import { useAnswerField } from "@/answers/useAnswerField"
import { cn } from "@/lib/utils"
import { AnswerVerdict } from "./AnswerVerdict"

/** Dotted lines for the reader to write on, which grow with what they write, and how they did. */
export function AnswerField(
  /** What to show. */
  { slot, matching = false }: Props,
) {
  const { saved, props } = useAnswerField(slot, matching)
  return (
    <span data-answer-box className={cn("block", matching && "flex items-center gap-1")}>
      <span
        className="book-field font-hand text-2xl"
        style={{ minHeight: `${slot.lines * LINE}rem` }}
      >
        {/* the field takes its height from a copy of the text, since it has none of its own */}
        <span aria-hidden className="invisible">
          {saved.text}{" "}
        </span>
        {matching ? (
          // no keyboard comes up on a phone, where tapping an answer is easier
          <input {...props} inputMode="none" className="text-center" />
        ) : (
          <textarea {...props} rows={1} />
        )}
      </span>
      <AnswerVerdict slot={slot} brief={matching} />
    </span>
  )
}

/** The height of a line, as `--field-line` in book.css has it. */
const LINE = 2.25

type Props = {
  /** The place to write. */
  slot: AnswerSlot
  /** Whether it takes the letter of a matching list. */
  matching?: boolean
}
