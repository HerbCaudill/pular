/**
 * Do something once no mouse button or finger is down. A verdict takes up room, and if it appeared in
 * the middle of a click, whatever was being clicked would move out from under the pointer.
 */
export function afterPress(
  /** What to do. */
  act: () => void,
) {
  if (pressed) waiting.push(act)
  else act()
}

let pressed = false

let waiting: (() => void)[] = []

/** Note that nothing is down any more, once the click itself has been dealt with. */
const release = () => {
  pressed = false
  setTimeout(() => {
    const ready = waiting
    waiting = []
    ready.forEach(act => act())
  })
}

window.addEventListener("pointerdown", () => (pressed = true), true)
window.addEventListener("pointerup", release, true)
window.addEventListener("pointercancel", release, true)
