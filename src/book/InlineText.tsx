import { Fragment, use, type ReactNode } from "react"
import type { AnswerSlot } from "@/answers/types"
import { targetTitles } from "@/content/targetTitles"
import type { Markup } from "@/content/types"
import { emptyBlanks } from "@/markup/emptyBlanks"
import { parseMarkup } from "@/markup/parseMarkup"
import type { Element, Inline } from "@/markup/types"
import { webReferences } from "@/markup/webReferences"
import { Link } from "@/router/Link"
import { AnswerBlank } from "./AnswerBlank"
import { ExerciseContext } from "./ExerciseContext"
import { FootnoteMark } from "./FootnoteMark"

/** A string of the book's markup as the web edition shows it. */
export function InlineText(
  /** What to show. */
  { source, at }: Props,
) {
  const slots = use(ExerciseContext)
  const nodes = webReferences(parseMarkup(source), targetTitles)
  const blanks = slots && at ? emptyBlanks(nodes) : []
  return renderNodes(nodes, blank => slots?.get(`${at}/blank-${blanks.indexOf(blank)}`))
}

/** Render strings and tagged runs in order. */
const renderNodes = (
  /** Parsed markup. */
  nodes: Inline[],
  /** Finds what the answer key says about a gap to fill in. */
  slotFor: SlotFor,
): ReactNode =>
  nodes.map((node, index) => (
    <Fragment key={index}>
      {typeof node === "string" ? renderSymbols(node) : renderElement(node, slotFor)}
    </Fragment>
  ))

/** Render one tagged run. */
const renderElement = (
  /** The run. */
  element: Element,
  /** Finds what the answer key says about a gap to fill in. */
  slotFor: SlotFor,
): ReactNode => {
  const { tag, attributes, children } = element
  const inside = renderNodes(children, slotFor)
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
    case "blank": {
      const width = `${Math.max(Number(attributes?.w) * 0.42, 3)}em`
      const slot = slotFor(element)
      if (slot) return <AnswerBlank slot={slot} width={width} />
      return (
        <span className="book-answer-line book-blank" style={{ width }}>
          <span className="book-hand">{inside}</span>
        </span>
      )
    }
    case "fn":
      return <FootnoteMark number={Number(attributes?.id)} />
    case "page":
      return (
        <Link href={`/${attributes?.to.replace("/", "#")}`} className="book-reference">
          {inside}
        </Link>
      )
    case "email":
      return (
        <a href={`mailto:${children.join("")}`} className="book-reference">
          {inside}
        </a>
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

/** Finds the place to write that a gap in the text stands for, if it is part of an exercise. */
type SlotFor = (blank: Element) => AnswerSlot | undefined

type Props = {
  /** Text in the book's inline markup. */
  source: Markup
  /** Where it is, as `slotAt` puts it, if it can have gaps for the reader to fill in. */
  at?: string
}
