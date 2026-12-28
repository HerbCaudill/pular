import { IconArrowBackUp, IconEraser, IconEye, IconEyeOff } from "@tabler/icons-react"
import { useState, useSyncExternalStore } from "react"
import { answerStore } from "@/answers/answerStore"
import type { AnswerSlot, SavedAnswer } from "@/answers/types"

/** Under an exercise: show or hide all its answers, and start it again. */
export function AnswerActions(
  /** What to show. */
  { slots, solution }: Props,
) {
  const answered = slots.filter(slot => slot.answer)
  const shown = useSyncExternalStore(
    answerStore.subscribe,
    () => answered.length > 0 && answered.every(({ id }) => answerStore.get(id).shown),
  )
  const written = useSyncExternalStore(answerStore.subscribe, () =>
    slots.some(({ id }) => answerStore.get(id).text),
  )
  const [open, setOpen] = useState(false)
  const [cleared, setCleared] = useState<Record<string, SavedAnswer>>()

  /** Give every place here something else to hold. */
  const change = (
    /** What a place should have, given what it has. */
    next: (saved: SavedAnswer) => SavedAnswer,
  ) =>
    answerStore.setAll(Object.fromEntries(slots.map(({ id }) => [id, next(answerStore.get(id))])))
  const clear = () => {
    setCleared(Object.fromEntries(slots.map(({ id }) => [id, answerStore.get(id)])))
    change(() => ({ text: "", checked: false, shown: false }))
  }
  const restore = () => {
    if (cleared) answerStore.setAll(cleared)
    setCleared(undefined)
  }

  if (!answered.length && !solution) return null
  const examples = !solution && answered.every(({ mode }) => mode === "example")
  const noun = examples ? (answered.length > 1 ? "examples" : "example") : "answers"
  const showing = solution ? open : shown
  return (
    <div className="mt-3 mb-6 font-sans text-sm">
      {solution && open && <p className="book-prose mb-3 whitespace-pre-line">{solution}</p>}
      <div className="flex justify-end gap-1.5">
        <button
          type="button"
          aria-expanded={showing}
          onClick={() =>
            solution ? setOpen(!open) : change(saved => ({ ...saved, shown: !shown }))
          }
          className={BUTTON}
        >
          {showing ? <IconEyeOff {...ICON} /> : <IconEye {...ICON} />}
          {showing ? "Hide" : "Show"} {noun}
        </button>
        {written ? (
          <button type="button" onClick={clear} className={BUTTON}>
            <IconEraser {...ICON} />
            Clear mine
          </button>
        ) : (
          cleared && (
            <button type="button" onClick={restore} className={BUTTON}>
              <IconArrowBackUp {...ICON} />
              Undo clear
            </button>
          )
        )}
      </div>
    </div>
  )
}

const BUTTON =
  "bg-button hover:bg-button-hover text-link weight-label flex min-h-9 items-center gap-1 rounded-md px-2.5 font-sans text-[0.8125rem] sm:min-h-7 sm:px-2"

const ICON = { "aria-hidden": true, className: "size-4" }

type Props = {
  /** The exercise's places to write. */
  slots: AnswerSlot[]
  /** The answer to an exercise with nowhere to write. */
  solution?: string
}
