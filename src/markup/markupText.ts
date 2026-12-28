import { parseMarkup } from "./parseMarkup"
import type { Inline } from "./types"

/** The words of a marked-up string as the web edition shows them, without any styling. */
export function markupText(
  /** Text in the book's inline markup. */
  source: string,
) {
  return parseMarkup(source).map(nodeText).join("").replace(/\s+/g, " ").trim()
}

/** The words of one node. */
const nodeText = (
  /** A string or a tagged run. */
  node: Inline,
): string => {
  if (typeof node === "string") return node
  if (node.tag === "br") return " "
  if (SILENT.has(node.tag)) return ""
  return node.children.map(nodeText).join("")
}

const SILENT = new Set(["fn", "blank", "page", "print"])
