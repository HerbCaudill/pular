/** A string in the book's inline markup; see content/README.md. */
export type Markup = string

/** One chapter of the book, as stored in content/chapters. */
export type Chapter = {
  /** Its address, such as `food`. */
  id: string
  /** Which part of the book it belongs to. */
  kind: "introduction" | "competence" | "text" | "reference"
  /** Its number within that part. */
  number?: number
  /** What it is about, such as "Food". */
  topic: Markup
  /** Its title in Pular. */
  title?: Markup
  /** What the title means. */
  english?: Markup
  /** "In this chapter", grouped as the book groups it. */
  contents?: ContentsGroup[]
  /** Its parts, in order. */
  sections: Section[]
  /** Notes at the foot of the page, which `<fn id="1"/>` numbers from one. */
  footnotes?: Markup[]
}

/** One heading of "In this chapter" and what it lists. */
export type ContentsGroup = {
  /** Such as "Vocabulary". */
  head: Markup
  /** The entries and the headings they point to. */
  items: { text: Markup; to: string }[]
}

/** What the overview at the front of the book says about one competence or text. */
export type OverviewRow = {
  /** The chapter's id. */
  chapter: string
  /** What its title means; the overview often puts it more briefly than the chapter does. */
  english: Markup
  /** Headings in the chapter, which give the entries their wording. */
  vocabulary: string[]
  /** The same for its grammar. */
  grammar: string[]
  /** The same for its cultural notes. */
  culture: string[]
  /** Pular words, and the notes that explain them. */
  keyWords: { text: string; to: string }[]
}

/** A part of a chapter. */
export type Section = {
  /** Which part it is; the opening has no title. */
  kind: "opening" | "vocabulary" | "grammar" | "exercises"
  /** What it holds. */
  blocks: Block[]
}

/** The language a column is in. */
export type Language = "pular" | "english"

/**
 * A cell of an exercise grid: one string, or several lines. In an `answer` column every line is one
 * to write on; in any other, only the lines after the first are.
 */
export type GridCell = Markup | Markup[]

/** An answer to write in, which may hold an example. */
export type Answer = Markup | { label: Markup; text: Markup }

/** A cell of a grammar table. */
export type TableCell = {
  /** What it says. */
  text: Markup
  /** How it is set, such as `head` or `form`. */
  kind: string
  /** How many columns it covers. */
  colspan?: number
  /** How many rows it covers. */
  rowspan?: number
  /**
   * Whether it is shaded, or hatched to show there is no such form. A table that tells three groups
   * of rows apart shades the first `dark`, the second lightly and the third not at all.
   */
  shade?: true | "dark" | "hatch"
  /** Draws the line to its right even though the table's rules leave that line out. */
  ruledRight?: true
}

/** How a line between two columns or rows is drawn when it isn't a hairline; `none` leaves it out. */
export type Rule = "dashed" | "heavy" | "double" | "none"

/** Which lines are drawn each way, numbered by how many columns or rows come before them. */
export type RuledLines = Partial<Record<Rule, number[]>>

/** The lines in a table that aren't hairlines, or `none` for a table with no lines at all. */
export type TableRules = "none" | { columns?: RuledLines; rows?: RuledLines }

/** What a chapter is made of. */
export type Block =
  | { type: "heading"; level?: 3 | 4; id: string; text: Markup; only?: "print" }
  | { type: "p"; text: Markup; dropCap?: true }
  | { type: "list"; items: Markup[] }
  | { type: "vocab"; columns: Language[]; head?: Markup[]; rows: Markup[][] }
  | { type: "phrases"; rows: Markup[][] }
  | { type: "examples"; columns: Language[]; rows: Markup[][] }
  | {
      type: "table"
      title?: Markup
      rules: TableRules
      rows: TableCell[][]
      /** Set beside this many of the blocks after it, in the PDFs. */
      beside?: number
      /**
       * The share of the text column it takes in the PDFs, as in the 2001 book, when that isn't all of
       * it. A table that needs more room for its words takes more.
       */
      width?: number
      /** Runs over the margin in the PDFs, as in the 2001 book. */
      wide?: true
      /** The title over the rest of it, if the PDFs carry it over to another page. */
      continued?: string
      /** Set in the margin. */
      margin?: true
      /** Give its cells more space than other tables' in the PDFs. */
      roomy?: true
    }
  | { type: "cartoon-title"; parts: { pular: Markup; english?: Markup }[] }
  | {
      type: "art"
      art: string
      caption?: Markup
      /** Set large across the edge of the text and the margin, with its caption in the margin. */
      intoMargin?: true
    }
  | { type: "panels"; spans?: number[]; panels: { text: Markup; reply?: true }[][] }
  | { type: "dialogue"; art: string; lines: Markup[]; right?: Markup[] }
  | Note
  | { type: "gloss"; entries: Markup[] }
  | { type: "story"; text: Markup; dropCap?: true }
  | { type: "caption"; text: Markup }
  | Exercise
  | { type: "proverb"; pular: Markup; english: Markup }
  | { type: "phrase"; pular: Markup; english: Markup }
  | { type: "art-title"; text: Markup }
  | { type: "items"; start?: number; items: { prompt: Markup; answers: Answer[] }[] }
  | {
      type: "grid"
      columns: ("prompt" | "answer" | "given")[]
      head?: Markup[]
      rows: GridCell[][]
    }
  | { type: "matching"; columns: ("mark" | "prompt" | "answer" | "match")[]; rows: Markup[][] }
  | { type: "word-bank"; words: Markup[] }
  | { type: "lines"; count: number }
  | { type: "art-lines"; art: string; lines: number }
  | { type: "columns"; columns: { prompt: Markup; lines: number }[] }
  | { type: "draw-box" }
  | { type: "draw-panels"; captions: Markup[] }
  | { type: "conversation"; lines: { speaker: Markup; text: Markup }[] }
  | { type: "statements"; lines: Markup[] }
  | { type: "instructions"; text: Markup }

/** A note in the margin. */
export type Note = {
  /** Always `note`. */
  type: "note"
  /** Which of the four kinds it is. */
  icon: "wisdom" | "key" | "culture" | "note"
  /** A title over the first of a group. */
  title?: Markup
  /** What it says. */
  blocks: Block[]
}

/** One exercise. */
export type Exercise = {
  /** Always `exercise`. */
  type: "exercise"
  /** Its address within the chapter. */
  id: string
  /** Its name. */
  title: Markup
  /** What to do. */
  instructions?: Markup
  /** Its parts and the notes beside it. */
  blocks: Block[]
}

/** A block of one particular type. */
export type BlockOf<T extends Block["type"]> = Extract<Block, { type: T }>

/** The size of a drawing. */
export type DrawingSize = {
  /** Width in the drawing's own units; cartoons that fill the page are over 2,000. */
  width: number
  /** Height in the same units. */
  height: number
  /** The share of the column it takes, when that isn't all of it or its natural size. */
  share?: number
  /** The gaps in its lettering for the reader to fill in, in the order they are read. */
  blanks?: DrawingBlank[]
}

/** A gap to fill in within a drawing, in the drawing's own units. */
export type DrawingBlank = {
  /** Where its line starts. */
  x: number
  /** How high its line is. */
  y: number
  /** How long its line is. */
  width: number
}

/**
 * How an answer is judged. Only one wording is right in an `exact` exercise. In a `compare` one there
 * are others besides those listed, so the reader compares theirs with ours. In an `example` one every
 * reader's answer is different, and ours only shows what one could be.
 */
export type AnswerMode = "exact" | "compare" | "example"

/** What an answer is written in, which decides how its handwriting looks. */
export type AnswerLanguage = "pular" | "english"

/** What the answer key says about one place to write. */
export type KeyAnswer = {
  /** The wordings to accept, in plain text; the reader is shown the first. */
  accept: string[]
  /** What it means, in exercises that ask for that too. */
  english?: string
  /** How it is judged, if not as the rest of the exercise is. */
  mode?: AnswerMode
}

/** The answers to one exercise. */
export type ExerciseKey = {
  /** How its answers are judged; more than one take turns, as when each row has Pular then English. */
  modes: AnswerMode[]
  /** What its answers are written in, if not all in Pular; more than one take turns too. */
  languages?: AnswerLanguage[]
  /** Treats all the empty lines of a cell or question as one answer. */
  paragraphs?: true
  /** One for each place to write, in reading order, or null where we have no answer to give. */
  answers?: (KeyAnswer | null)[]
  /** The answer to an exercise that has nowhere to write. */
  solution?: string
}
