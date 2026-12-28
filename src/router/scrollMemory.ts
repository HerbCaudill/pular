/** How far down each visit was scrolled. It outlives a reload, so an update doesn't lose the reader's place. */
export const scrollMemory = {
  /** How far down a visit was left, if it has been seen before. */
  recall: (
    /** Which visit. */
    key: string,
  ) => positions[key],
  /** Remember how far down a visit is. */
  save: (
    /** Which visit. */
    key: string,
    /** Pixels from the top. */
    position: number,
  ) => {
    positions[key] = position
    sessionStorage.setItem(KEY, JSON.stringify(positions))
  },
}

/** What an earlier page in this tab remembered, unless the reader came here afresh. */
function readPositions(): Record<string, number | undefined> {
  const [navigation] = performance.getEntriesByType?.("navigation") ?? []
  if ((navigation as PerformanceNavigationTiming | undefined)?.type === "navigate") return {}
  return JSON.parse(sessionStorage.getItem(KEY) ?? "{}")
}

const KEY = "scroll-positions"

const positions = readPositions()
