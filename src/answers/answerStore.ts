import type { SavedAnswer } from "./types"

/** What the reader has written, kept on their own device and nowhere else. */
export const answerStore = {
  /** What is in one place to write. */
  get: (
    /** Its slot's id. */
    id: string,
  ): SavedAnswer => answers[id] ?? NOTHING,

  /** Change some of what is in one place to write. */
  set: (
    /** Its slot's id. */
    id: string,
    /** What is different now. */
    change: Partial<SavedAnswer>,
  ) => answerStore.setAll({ [id]: { ...answerStore.get(id), ...change } }),

  /** Replace what is in several places at once. */
  setAll: (
    /** What each should have, by slot id. */
    changed: Record<string, SavedAnswer>,
  ) => {
    const all = Object.entries({ ...answers, ...changed })
    answers = Object.fromEntries(all.filter(([, { text, shown }]) => text || shown))
    try {
      localStorage.setItem(KEY, JSON.stringify(answers))
    } catch {
      // private windows and full disks can refuse, and then the answers last until the page closes
    }
    listeners.forEach(listener => listener())
  },

  /** Hear about every change. */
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

/** Read what was saved, or start afresh if there is nothing usable. */
const load = (): Record<string, SavedAnswer> => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}")
  } catch {
    return {}
  }
}

const KEY = "pular-answers"

/** What an untouched place has in it. */
const NOTHING: SavedAnswer = { text: "", checked: false, shown: false }

const listeners = new Set<() => void>()

let answers = load()

// the same book open in another tab
window.addEventListener("storage", ({ key }) => {
  if (key !== KEY && key !== null) return
  answers = load()
  listeners.forEach(listener => listener())
})
