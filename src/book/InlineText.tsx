import { Fragment, type ReactNode } from "react"
import { targetTitles } from "@/content/targetTitles"
import type { Markup } from "@/content/types"
import { parseMarkup } from "@/markup/parseMarkup"
import type { Element, Inline } from "@/markup/types"
import { webReferences } from "@/markup/webReferences"
import { Link } from "@/router/Link"

/** A string of the book's markup as the web edition shows it. */
export function InlineText(
  /** What to show. */
  { source }: Props,
) {
  return renderNodes(webReferences(parseMarkup(source), targetTitles))
}

/** Render strings and tagged runs in order. */
const renderNodes = (
  /** Parsed markup. */
  nodes: Inline[],
): ReactNode =>
  nodes.map((node, index) => (
    <Fragment key={index}>
      {typeof node === "string" ? renderSymbols(node) : renderElement(node)}
    </Fragment>
  ))

/** Render one tagged run. */
const renderElement = (
  /** The run. */
  { tag, attributes, children }: Element,
): ReactNode => {
  const inside = renderNodes(children)
  switch (tag) {
    case "br":
      return <br />
    case "b":
      return <b>{inside}</b>
    case "term":
      return <b lang="ff">{inside}</b>
    case "i":
      return <i>{inside}</i>
    case "fr":
      return <i lang="fr">{inside}</i>
    case "u":
      return <u>{inside}</u>
    case "sup":
      return <sup>{inside}</sup>
    case "sub":
      return <sub>{inside}</sub>
    case "r":
      return <span className="not-italic">{inside}</span>
    case "n":
      return <span className="font-normal">{inside}</span>
    case "en":
      return <span className="book-hint">{inside}</span>
    case "def":
      return <span className="book-defined">{inside}</span>
    case "hand":
      return <span className="book-hand">{inside}</span>
    case "caps":
      return <span className="book-caps">{inside}</span>
    case "blank":
      return (
        <span
          className="book-blank"
          style={{ minWidth: `${Math.max(Number(attributes?.w) * 0.42, 3)}em` }}
        >
          <span className="book-hand">{inside}</span>
        </span>
      )
    case "fn": {
      const id = attributes?.id
      return (
        <sup id={`fnref-${id}`}>
          <Link href={`#fn-${id}`} aria-label={`Footnote ${id}`} className="book-link px-0.5">
            {id}
          </Link>
        </sup>
      )
    }
    case "page":
      return (
        <Link href={`/${attributes?.to.replace("/", "#")}`} className="book-link">
          {inside}
        </Link>
      )
    case "web":
      return inside
    case "print":
      return null
  }
}

/** Draw the few symbols that phones would otherwise show in some other font, or as emoji. */
const renderSymbols = (
  /** Text between tags. */
  text: string,
) =>
  text.split(/([❶-❾✖→])/).map((part, index) => {
    if (index % 2 === 0) return part
    if (part === "→") return <Fragment key={index}>{"→\uFE0E"}</Fragment>
    if (part === "✖")
      return (
        <b key={index} className="font-sans">
          ×
        </b>
      )
    return (
      <span key={index} className="book-disk">
        {part.charCodeAt(0) - "❶".charCodeAt(0) + 1}
      </span>
    )
  })

type Props = {
  /** Text in the book's inline markup. */
  source: Markup
}
