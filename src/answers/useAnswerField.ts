import type { ChangeEvent, FocusEvent, KeyboardEvent } from "react"
import { afterPress } from "./afterPress"
import { answerStore } from "./answerStore"
import { focusedSlot } from "./focusedSlot"
import { hookedLetters } from "./hookedLetters"
import { insertLetter } from "./insertLetter"
import { joinPair, splitPair } from "./joinPair"
import { nextField } from "./nextField"
import type { AnswerSlot } from "./types"
import { useSavedAnswer } from "./useSavedAnswer"
import { verdictOn } from "./verdictOn"

/** What a field for an answer needs to save it, have it judged and take the special letters. */
export function useAnswerField(
  /** The place to write. */
  slot: AnswerSlot,
  /** Whether it takes the letter of a matching list. */
  matching = false,
) {
  const saved = useSavedAnswer(slot.id)
  const check = () => {
    if (answerStore.get(slot.id).text.trim()) answerStore.set(slot.id, { checked: true })
  }

  const write = ({ target, nativeEvent }: ChangeEvent<Field>) => {
    // the newest letter of a match replaces the last, and there is nothing more to wait for
    if (matching) {
      const text = target.value.trim().slice(-1).toLowerCase()
      return answerStore.set(slot.id, { text, checked: true })
    }
    // only as it is typed, and not when text is pasted or deleted
    const typed = /^insert(Composition)?Text$/.test((nativeEvent as InputEvent).inputType)
    if (typed && slot.hooked) joinPair(target)
    answerStore.set(slot.id, { text: target.value, checked: false })
  }

  const pressKey = (event: KeyboardEvent<Field>) => {
    const field = event.currentTarget
    if (event.nativeEvent.isComposing) return
    if (event.altKey && !event.ctrlKey && !event.metaKey) {
      // Option and a letter types something else on a Mac, so go by the key itself
      const letter = hookedLetters.find(({ code }) => code === event.code)?.letter
      if (letter) insertLetter(field, event.shiftKey ? letter.toUpperCase() : letter)
      else if (event.code === "KeyA" && slot.answer)
        answerStore.set(slot.id, { shown: !answerStore.get(slot.id).shown })
      else return
      event.preventDefault()
      return
    }
    if (event.key === "Escape") return field.blur()
    if (event.key === "Backspace" && splitPair(field)) {
      answerStore.set(slot.id, { text: field.value, checked: false })
      event.preventDefault()
      return
    }
    // an example can run to several lines
    if (event.key !== "Enter" || slot.mode === "example") return
    event.preventDefault()
    const again = answerStore.get(slot.id).checked
    check()
    // stay to try again, unless there is nothing to put right or the reader has had enough
    const now = answerStore.get(slot.id)
    if (again || !now.text.trim() || !verdictOn(slot, now) || verdictOn(slot, now) === "right")
      nextField(field)?.focus()
  }

  return {
    saved,
    props: {
      "data-answer": true,
      "aria-label": `Answer ${slot.number}`,
      value: saved.text,
      autoCapitalize: "off",
      autoComplete: "off",
      autoCorrect: "off",
      spellCheck: false,
      enterKeyHint: slot.mode === "example" ? undefined : ("next" as const),
      onChange: write,
      onFocus: ({ currentTarget }: FocusEvent<Field>) =>
        focusedSlot.set({ slot, field: currentTarget, matching }),
      onBlur: ({ currentTarget }: FocusEvent<Field>) => {
        if (focusedSlot.get()?.field === currentTarget) focusedSlot.set(undefined)
        afterPress(check)
      },
      onKeyDown: pressKey,
    },
  }
}

/** Either kind of field. */
type Field = HTMLInputElement | HTMLTextAreaElement
