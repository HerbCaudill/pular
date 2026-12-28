/** Every inline tag the book's text uses. */
export type Tag =
  | "b"
  | "blank"
  | "br"
  | "caps"
  | "def"
  | "en"
  | "fn"
  | "fr"
  | "hand"
  | "i"
  | "label"
  | "n"
  | "page"
  | "print"
  | "r"
  | "sub"
  | "sup"
  | "term"
  | "u"
  | "web"

/** A tagged run of text, such as `<b>…</b>` or `<br/>`. */
export type Element = {
  /** What the run is. */
  tag: Tag
  /** Values written in the tag, such as a link's target. */
  attributes?: Record<string, string>
  /** What the tag wraps; empty when it closes itself. */
  children: Inline[]
}

/** A piece of running text. */
export type Inline = string | Element
