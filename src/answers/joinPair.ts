import { hookedLetters } from "./hookedLetters"

/**
 * Turn a pair such as `bh` into the letter it stands for as soon as it has been typed. No Pular word
 * has these pairs, but a translation in parentheses can, as in “many”.
 */
export function joinPair(
  /** The field, with the cursor after what was typed. */
  field: HTMLInputElement | HTMLTextAreaElement,
) {
  joined = undefined
  const end = field.selectionStart ?? field.value.length
  const before = field.value.slice(0, end)
  if (before.lastIndexOf("(") > before.lastIndexOf(")")) return
  const typed = before.slice(-2)
  const letter = hookedLetters.find(({ pair }) => pair === typed.toLowerCase())?.letter
  if (!letter) return
  const capital = typed[0] !== typed[0].toLowerCase()
  field.setRangeText(capital ? letter.toUpperCase() : letter, end - 2, end, "end")
  joined = { field, typed, end: end - 1 }
}

/** If the last thing to happen was that a pair became a letter, put the pair back. */
export function splitPair(
  /** The field that the reader is deleting in. */
  field: HTMLInputElement | HTMLTextAreaElement,
) {
  if (joined?.field !== field || field.selectionStart !== joined.end) return false
  const { typed, end } = joined
  field.setRangeText(typed, end - 1, end, "end")
  joined = undefined
  return true
}

let joined:
  | {
      /** Where it happened. */
      field: Element
      /** The pair as it was typed. */
      typed: string
      /** Where the letter ends. */
      end: number
    }
  | undefined
