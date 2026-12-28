import type { Element, Inline, Tag } from "./types"

/** Turn a string of the book's inline markup into a tree. */
export function parseMarkup(
  /** Text with tags such as `<b>` and `<page to="…"/>`. */
  source: string,
): Inline[] {
  const root: Inline[] = []
  const open: Element[] = []
  const append = (node: Inline) => (open.at(-1)?.children ?? root).push(node)

  for (const part of source.split(/(<[^>]*>)/)) {
    if (part === "") continue
    if (!part.startsWith("<")) {
      append(decode(part))
      continue
    }
    const match = /^<(\/?)([a-z]+)((?:\s+[a-z]+="[^"]*")*)\s*(\/?)>$/.exec(part)
    if (!match || !isTag(match[2])) throw new Error(`Unknown markup ${part} in: ${source}`)
    const [, closing, tag, attributeSource, selfClosing] = match
    if (closing) {
      if (open.pop()?.tag !== tag) throw new Error(`Unexpected ${part} in: ${source}`)
      continue
    }
    const attributes = readAttributes(attributeSource)
    const element: Element = { tag: tag as Tag, ...(attributes && { attributes }), children: [] }
    append(element)
    if (!selfClosing) open.push(element)
  }

  if (open.length > 0) throw new Error(`Unclosed <${open.at(-1)?.tag}> in: ${source}`)
  return root
}

/** Is this a tag the book uses? */
const isTag = (
  /** The name between the angle brackets. */
  name: string,
) => TAGS.has(name as Tag)

/** Read `name="value"` pairs, or nothing when there are none. */
const readAttributes = (
  /** The part of the tag after its name. */
  source: string,
) => {
  const pairs = [...source.matchAll(/([a-z]+)="([^"]*)"/g)].map(([, name, value]) => [name, value])
  return pairs.length > 0 ? (Object.fromEntries(pairs) as Record<string, string>) : undefined
}

/** Replace the three escaped characters with the real ones. */
const decode = (
  /** Text between tags. */
  text: string,
) => text.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&")

const TAGS = new Set<Tag>([
  "b",
  "blank",
  "br",
  "caps",
  "def",
  "email",
  "en",
  "fn",
  "fr",
  "hand",
  "i",
  "n",
  "page",
  "print",
  "r",
  "sub",
  "sup",
  "term",
  "u",
  "web",
])
