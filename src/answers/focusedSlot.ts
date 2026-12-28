import type { AnswerSlot } from "./types"

/** The place the reader is writing in now, if any, which the special letters go into. */
export const focusedSlot = {
  /** The place and its field. */
  get: () => focused,

  /** Say that the reader has gone to another field, or to none. */
  set: (
    /** Where they are. */
    next: FocusedSlot | undefined,
  ) => {
    focused = next
    listeners.forEach(listener => listener())
  },

  /** Hear about every move. */
  subscribe: (
    /** Called after each. */
    listener: () => void,
  ) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
}

let focused: FocusedSlot | undefined

const listeners = new Set<() => void>()

/** A place to write, and the field on the page that it is written in. */
export type FocusedSlot = {
  /** The place. */
  slot: AnswerSlot
  /** Its field. */
  field: HTMLInputElement | HTMLTextAreaElement
  /** Whether it takes the letter of a matching list. */
  matching: boolean
}
