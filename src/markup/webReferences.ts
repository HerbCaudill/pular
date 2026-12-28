import type { Inline } from "./types"

/** Reword “see page 46” as “see The stative”: on the web a reference names its target and links there. */
export function webReferences(
  /** Parsed markup. */
  nodes: Inline[],
  /** The title at each address, such as `food/the-stative`. */
  titles: ReadonlyMap<string, string>,
): Inline[] {
  const result: Inline[] = []
  for (const node of nodes) {
    if (typeof node === "string") {
      result.push(node)
      continue
    }
    if (node.tag !== "page") {
      result.push({ ...node, children: webReferences(node.children, titles) })
      continue
    }
    const target = node.attributes?.to ?? ""
    const before = result.at(-1)
    // “See ‘Object pronouns,’ page 56” already names the heading, so name the chapter instead
    const named = typeof before === "string" && /[”’] pages? $/.test(before)
    const title = titles.get(named ? target.split("/")[0] : target)
    if (!title) throw new Error(`No heading at ${target}`)
    if (typeof before === "string")
      result[result.length - 1] = before
        .replace(/([”’]) pages? $/, "$1 in ")
        .replace(/\bon pages? $/, "under ")
        .replace(/\bpages? $/, "")
    result.push({ ...node, children: [title] })
  }
  return result
}
