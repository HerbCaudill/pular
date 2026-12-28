import { chapterOutline } from "@/content/chapterOutline"
import { findChapter } from "@/content/findChapter"
import { offsetIn } from "./offsetIn"
import { readingLine } from "./readingLine"

/**
 * The section of a part of the book that is being read, named as in its chapter's outline, or "" when
 * the reader is in none. A section runs from its heading to the next. A cultural note or key words
 * runs only as far as the note does: boxed within the text it is read in its turn, but in the margin
 * it gives way to the text beside it, unless it was already the one marked.
 */
export function findSection(
  /** The element that scrolls. */
  scroller: HTMLElement,
  /** The part being read. */
  part: HTMLElement,
  /** What is already known. */
  { marked = "", arrivedAt }: Known = {},
) {
  const chapter = findChapter(part.dataset.address?.slice(1) ?? "")
  if (!chapter) return ""
  const names = new Set(chapterOutline(chapter).flatMap(({ items }) => items.map(({ to }) => to)))
  /** What the outline calls a heading, if it lists it. */
  const nameOf = (
    /** A heading. */
    heading: Element,
  ) => {
    const name = heading.id.slice(chapter.id.length + 1)
    return names.has(name) ? name : ""
  }

  // an address can lead into a note in the margin, which its position alone would pass over
  const arrivedIn = arrivedAt && noteHeading(arrivedAt, nameOf)
  if (arrivedIn) return nameOf(arrivedIn)

  const line = arrivedAt ? offsetIn(scroller, arrivedAt) : readingLine(scroller)
  const headings = [...part.querySelectorAll<HTMLElement>("h2, h3, h4")]
  const inText = headings.filter(
    // the heading of a group, such as "Grammar", ends the section before it without starting one
    heading => !heading.closest("aside") && (heading.matches("h2") || nameOf(heading)),
  )
  const notes = headings
    .filter(heading => heading.closest("aside") && nameOf(heading))
    .map((heading, index, all) => {
      const note = heading.closest("aside")!
      const next = all[index + 1]
      const end = next && note.contains(next) ? next : undefined
      return {
        name: nameOf(heading),
        top: offsetIn(scroller, heading),
        bottom: end ? offsetIn(scroller, end) : bottomOf(scroller, note),
        inMargin: getComputedStyle(note).float !== "none",
      }
    })

  const noted = notes.filter(({ top, bottom }) => top <= line && bottom > line)
  // what was marked keeps its mark while it is still being read, so that a short section a link led
  // to isn't given up to its neighbor at the first touch
  const stays =
    !arrivedAt &&
    marked &&
    (noted.some(({ name }) => name === marked) ||
      inText.some(
        heading =>
          nameOf(heading) === marked &&
          offsetIn(scroller, heading) <= line &&
          bottomOf(scroller, heading) > scroller.scrollTop,
      ))
  if (stays) return marked

  const heading = inText.findLast(heading => offsetIn(scroller, heading) <= line)
  const boxed = noted.find(note => !note.inMargin)?.name
  return (boxed ?? (heading && nameOf(heading))) || (noted[0]?.name ?? "")
}

/** The heading that something in a note comes under; one box can hold several notes. */
const noteHeading = (
  /** Something that may be in a note. */
  element: Element,
  /** What the outline calls a heading, if it lists it. */
  nameOf: (heading: Element) => string,
) => {
  const headings = [...(element.closest("aside")?.querySelectorAll("h4") ?? [])].filter(nameOf)
  const above = headings.findLast(
    heading =>
      heading === element ||
      heading.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING,
  )
  // a note's first words can come before its heading
  return above ?? headings[0]
}

/** How far down what scrolls something ends. */
const bottomOf = (
  /** The element that scrolls. */
  scroller: HTMLElement,
  /** Something in it. */
  element: Element,
) => offsetIn(scroller, element) + element.getBoundingClientRect().height

type Known = {
  /** The section marked until now. */
  marked?: string
  /** What an address has just led to, if the reader hasn't moved from it. */
  arrivedAt?: Element
}
