import { useEffect } from "react"
import { chapters } from "@/content/chapters"
import { routeStore } from "@/router/routeStore"
import type { useSearchBox } from "./useSearchBox"

/** Listen for the keys that `ShortcutsDialog` describes. */
export function useShortcuts(
  /** The search box, and the ways to open and close it. */
  { input, open, show, dismiss }: ReturnType<typeof useSearchBox>,
  /** Called for `?`. */
  showHelp: () => void,
) {
  useEffect(() => {
    const press = (
      /** A key press anywhere on the page. */
      event: KeyboardEvent,
    ) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return
      if (document.querySelector("dialog[open]")) return
      // an answer to an exercise can have any of these in it
      if ((event.target as Element).closest?.("[data-answer]")) return
      const { path } = routeStore.get()
      const inBox = event.target === input.current
      // an open footnote has its own use for Escape
      const closing =
        event.key === "Escape" && open && !document.activeElement?.closest("[role=dialog]")
      const action = closing
        ? dismiss
        : path === "/search" && searchKeys[event.key]
          ? () => searchKeys[event.key](input.current)
          : inBox
            ? undefined
            : {
                "/": show,
                "?": showHelp,
                ArrowLeft: neighbor(path, -1),
                ArrowRight: neighbor(path, 1),
              }[event.key]
      if (!action) return
      event.preventDefault()
      action()
    }
    window.addEventListener("keydown", press)
    return () => window.removeEventListener("keydown", press)
  }, [input, open, show, dismiss, showHelp])
}

/** Go to the chapter before or after this one, if there is one. */
const neighbor = (
  /** The current path. */
  path: string,
  /** Which way to go. */
  step: 1 | -1,
) => {
  const index = chapters.findIndex(chapter => path === `/${chapter.id}`)
  const chapter = index >= 0 && chapters[index + step]
  // a wide table or cartoon in focus uses the arrows to scroll, and an open footnote keeps the reader here
  if (!chapter || document.activeElement?.closest("[data-sideways], [role=dialog]"))
    return undefined
  return () => routeStore.go(`/${chapter.id}`)
}

/** Move focus through the results, with the search box above the first one. */
const moveBy =
  (
    /** Down or up. */
    step: 1 | -1,
  ) =>
  (
    /** The search box. */
    input: HTMLInputElement | null,
  ) => {
    const results = [...document.querySelectorAll<HTMLElement>("[data-result]")]
    const next = results.indexOf(document.activeElement as HTMLElement) + step
    if (next < 0) input?.focus()
    else results[next]?.focus()
  }

const searchKeys: Record<string, (input: HTMLInputElement | null) => void> = {
  ArrowDown: moveBy(1),
  ArrowUp: moveBy(-1),
}
