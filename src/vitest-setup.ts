import "@testing-library/jest-dom/vitest"

/** jsdom has no layout, so nothing in it is ever resized or scrolled into view. */
class NoObserver {
  observe() {}
  disconnect() {}
}

Object.assign(globalThis, { IntersectionObserver: NoObserver, ResizeObserver: NoObserver })
