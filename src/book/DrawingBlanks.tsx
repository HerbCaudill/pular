import { use } from "react"
import drawings from "../../content/drawings.json"
import { slotAt } from "@/answers/slotAt"
import type { AnswerSlot } from "@/answers/types"
import { useAnswerField } from "@/answers/useAnswerField"
import { verdictOn } from "@/answers/verdictOn"
import type { DrawingBlank, DrawingSize } from "@/content/types"
import { cn } from "@/lib/utils"
import { AnswerVerdict } from "./AnswerVerdict"
import { ExerciseContext } from "./ExerciseContext"

/** Fields over the gaps in a drawing's lettering. */
export function DrawingBlanks(
  /** What to show. */
  { name, path }: Props,
) {
  const slots = use(ExerciseContext)
  const drawing: DrawingSize = drawings[name as keyof typeof drawings]
  return drawing.blanks?.map((blank, index) => {
    const slot = slots?.get(slotAt(path, index))
    return slot && <BlankInDrawing key={index} slot={slot} blank={blank} drawing={drawing} />
  })
}

/** One field, set on its dotted line. */
function BlankInDrawing(
  /** What to show. */
  { slot, blank, drawing }: BlankProps,
) {
  const { saved, props } = useAnswerField(slot)
  // there is no room beside a gap in a drawing, so our answer takes the place of the reader’s
  const verdict = verdictOn(slot, saved)
  const ours = saved.shown && verdict !== "right" && slot.answer?.accept[0]
  const across = (length: number) => `${(length / drawing.width) * 100}%`
  return (
    <span
      data-answer-box
      className="absolute flex items-end"
      style={{
        left: across(blank.x),
        width: across(blank.width),
        bottom: `${(1 - blank.y / drawing.height) * 100}%`,
      }}
    >
      <span
        data-judged={(!ours && verdict) || undefined}
        className={cn("book-drawing-field font-hand", ours && "text-link")}
        style={{ fontSize: `max(1rem, ${(LETTERING / drawing.width) * 100}cqw)` }}
      >
        <span aria-hidden className="invisible">
          {ours || saved.text || "\u00a0"}
        </span>
        <input {...props} {...(ours && { value: ours, readOnly: true })} />
        {!ours && (
          <span className="pointer-events-none absolute right-0 bottom-0.5">
            <AnswerVerdict slot={slot} brief />
          </span>
        )}
      </span>
    </span>
  )
}

/** How large the handwriting is, in a drawing's own units, to go with the lettering around it. */
const LETTERING = 100

type Props = {
  /** The drawing's file name in art/, without the extension. */
  name: string
  /** Where it sits in the chapter. */
  path: string
}

type BlankProps = {
  /** The place to write. */
  slot: AnswerSlot
  /** Where its line is. */
  blank: DrawingBlank
  /** The drawing it is in. */
  drawing: DrawingSize
}
