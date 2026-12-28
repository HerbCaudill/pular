import type { Element, Inline } from "./types"

/** The gaps in some parsed text that have nothing in them yet, in order. */
export function emptyBlanks(
  /** Parsed markup. */
  nodes: Inline[],
): Element[] {
  return nodes.flatMap(node => {
    if (typeof node === "string") return []
    if (node.tag === "blank" && node.children.length === 0) return [node]
    return emptyBlanks(node.children)
  })
}
