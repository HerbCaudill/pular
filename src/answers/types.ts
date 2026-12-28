import type { AnswerLanguage, AnswerMode, KeyAnswer } from "@/content/types"

/** A place in an exercise for the reader to write. */
export type Slot = {
  /** Where it is: its block's path in the chapter, then its place there. */
  at: string
  /** How many lines the book leaves for it. */
  lines: number
}

/** A place to write, with what the answer key says about it. */
export type AnswerSlot = Slot & {
  /** What the reader's answer is saved under, such as `food/no-its-not/3`. */
  id: string
  /** Its place in the exercise, counting from one. */
  number: number
  /** How it is judged. */
  mode: AnswerMode
  /** What it is written in. */
  language: AnswerLanguage
  /** Our answer, if we have one. */
  answer: KeyAnswer | null
  /** Whether answers here can need the letters that most keyboards lack. */
  hooked: boolean
}

/** What a reader has done with one place to write. */
export type SavedAnswer = {
  /** What they wrote. */
  text: string
  /** Whether they have finished writing it, so that it can be judged. */
  checked: boolean
  /** Whether our answer is showing. */
  shown: boolean
}

/**
 * How an answer compares with ours: `right`, right but for its special letters (`spelling`), or
 * something else.
 */
export type Verdict = "right" | "spelling" | "different"
