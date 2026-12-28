import { useLayoutEffect, useRef, useSyncExternalStore } from "react"
import { answerStore } from "@/answers/answerStore"
import { focusedSlot } from "@/answers/focusedSlot"
import { hookedLetters } from "@/answers/hookedLetters"
import { insertLetter } from "@/answers/insertLetter"
import { useSavedAnswer } from "@/answers/useSavedAnswer"
import { placeUnder } from "./placeUnder"

/** Under the field being written in: the letters that keyboards lack, and a way to see the answer. */
export function AnswerToolbar(
  /** No external configuration. */
  _props: Props,
) {
  const focused = useSyncExternalStore(focusedSlot.subscribe, focusedSlot.get)
  const { shown } = useSavedAnswer(focused?.slot.id ?? "")
  const bar = useRef<HTMLDivElement>(null)

  // also after each change, since a verdict makes the field's box taller
  useLayoutEffect(() => {
    const box = focused?.field.closest("[data-answer-box]")
    if (!box || !bar.current) return
    return placeUnder(bar.current, box)
  })

  // a matching list has the next prompt right underneath, and is answered with a plain letter
  if (!focused || focused.matching) return null
  const { slot, field } = focused
  if (!slot.answer && !slot.hooked) return null
  return (
    <div
      ref={bar}
      role="toolbar"
      aria-label="Help with this answer"
      // pressing a button here leaves the cursor, and a phone's keyboard, where they are
      onPointerDown={event => event.preventDefault()}
      onMouseDown={event => event.preventDefault()}
      className="border-border bg-background fixed top-0 left-0 z-20 flex items-center gap-1 rounded-lg border p-1 font-sans text-sm shadow-md"
    >
      {slot.hooked &&
        hookedLetters.map(({ letter, pair, key }) => (
          <button
            key={letter}
            type="button"
            tabIndex={-1}
            lang="ff"
            title={`Type ${pair} or Alt+${key}`}
            onClick={() => insertLetter(field, letter)}
            className="hover:bg-hover size-10 rounded-md text-lg sm:size-8"
          >
            {letter}
          </button>
        ))}
      {slot.answer && (
        <button
          type="button"
          tabIndex={-1}
          title="Alt+A"
          onClick={() => answerStore.set(slot.id, { shown: !shown })}
          className="hover:bg-hover min-h-10 rounded-md px-2.5 whitespace-nowrap sm:min-h-8"
        >
          {shown ? "Hide" : "Show"} {slot.mode === "example" ? "example" : "answer"}
        </button>
      )}
    </div>
  )
}

type Props = Record<string, never>
