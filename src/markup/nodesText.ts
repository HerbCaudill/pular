import type { Inline } from "./types"

/** The words of some parsed markup as the web edition shows them. */
export function nodesText(
  /** Strings and tagged runs. */
  nodes: Inline[],
): string {
  return nodes.map(nodeText).join("")
}

/** The words of one node. */
const nodeText = (
  /** A string or a tagged run. */
  node: Inline,
): string => {
  if (typeof node === "string") return node
  if (node.tag === "br") return " "
  if (SILENT.has(node.tag)) return ""
  return nodesText(node.children)
}

/** Tags whose contents aren't part of what the text says. */
const SILENT = new Set(["fn", "blank", "print"])
