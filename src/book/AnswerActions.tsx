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
      <div className="flex gap-2">
        <button
          type="button"
          aria-expanded={showing}
          onClick={() =>
            solution ? setOpen(!open) : change(saved => ({ ...saved, shown: !shown }))
          }
          className={BUTTON}
        >
          {showing ? "Hide" : "Show"} {noun}
        </button>
        {written ? (
          <button type="button" onClick={clear} className={BUTTON}>
            Clear mine
          </button>
        ) : (
          cleared && (
            <button type="button" onClick={restore} className={BUTTON}>
              Undo clear
            </button>
          )
        )}
      </div>
    </div>
  )
}

const BUTTON =
  "border-border hover:bg-hover min-h-10 rounded-md border px-3 font-sans text-sm sm:min-h-8"

type Props = {
  /** The exercise's places to write. */
  slots: AnswerSlot[]
  /** The answer to an exercise with nowhere to write. */
  solution?: string
}
