import type { AnswerSlot } from "@/answers/types"
import { useAnswerField } from "@/answers/useAnswerField"
import { AnswerVerdict } from "./AnswerVerdict"

/** A gap in a sentence for the reader to fill in, which widens if they need more room. */
export function AnswerBlank(
  /** What to show. */
  { slot, width }: Props,
) {
  const { saved, props } = useAnswerField(slot)
  return (
    <span data-answer-box>
      <span className="book-answer-line book-blank" style={{ minWidth: `min(${width}, 100%)` }}>
        <span className="book-hand book-blank-field">
          <span aria-hidden className="invisible">
            {saved.text || "\u00a0"}
          </span>
          <input {...props} />
        </span>
      </span>
      <AnswerVerdict slot={slot} inline />
    </span>
  )
}

type Props = {
  /** The place to write. */
  slot: AnswerSlot
  /** How wide the gap is, as CSS has it. */
  width: string
}
