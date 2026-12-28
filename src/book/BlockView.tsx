import { blockAnchor } from "@/content/blockAnchor"
import type { Block } from "@/content/types"
import { cn } from "@/lib/utils"
import { AnswerGrid } from "./AnswerGrid"
import { ArtBlock } from "./ArtBlock"
import { CartoonTitle } from "./CartoonTitle"
import { Dialogue } from "./Dialogue"
import { Drawing } from "./Drawing"
import { drawingWidth } from "./drawingWidth"
import { Examples } from "./Examples"
import { ExerciseItems } from "./ExerciseItems"
import { ExerciseView } from "./ExerciseView"
import { Gloss } from "./Gloss"
import { GrammarTable } from "./GrammarTable"
import { InlineText } from "./InlineText"
import { Instructions } from "./Instructions"
import { MarginNote } from "./MarginNote"
import { Matching } from "./Matching"
import { Phrases } from "./Phrases"
import { Vocabulary } from "./Vocabulary"
import { useAddress } from "./useAddress"

/** One block of a chapter. */
export function BlockView(
  /** What to show. */
  { block, path, letter = "" }: Props,
) {
  const address = useAddress()
  const id = address(blockAnchor(path))
  switch (block.type) {
    case "heading": {
      if (block.only === "print") return null
      if (block.level === 4)
        return (
          <h4 id={address(block.id)} className="mt-7 mb-2 text-xl">
            <InlineText source={block.text} />
          </h4>
        )
      return (
        <h3 id={address(block.id)} className="book-ruled mt-10 mb-4 text-[1.375rem]">
          <InlineText source={block.text} />
        </h3>
      )
    }
    case "p":
      return (
        <p id={id} className={cn("book-prose my-4", block.dropCap && "book-drop-cap")}>
          <InlineText source={block.text} />
        </p>
      )
    case "story":
      return (
        <p
          id={id}
          lang="ff"
          className={cn("my-5 text-xl leading-relaxed", block.dropCap && "book-drop-cap")}
        >
          <InlineText source={block.text} />
        </p>
      )
    case "list":
      return (
        <ul className="book-list book-prose my-4">
          {block.items.map((item, index) => (
            <li key={index} id={address(blockAnchor(path, index))}>
              <InlineText source={item} />
            </li>
          ))}
        </ul>
      )
    case "vocab":
      return <Vocabulary block={block} path={path} />
    case "phrases":
      return <Phrases block={block} path={path} />
    case "examples":
      return <Examples block={block} path={path} />
    case "table":
      return <GrammarTable block={block} path={path} />
    case "cartoon-title":
      return (
        <div id={id}>
          <CartoonTitle block={block} />
        </div>
      )
    case "art":
      return <ArtBlock block={block} />
    case "dialogue":
      return (
        <div id={id}>
          <Dialogue block={block} />
        </div>
      )
    case "note":
      return <MarginNote note={block} path={path} />
    case "gloss":
      return <Gloss block={block} path={path} />
    case "caption":
      return (
        <p className="font-condensed weight-label my-3 text-base">
          <InlineText source={block.text} />
        </p>
      )
    case "exercise":
      return <ExerciseView exercise={block} path={path} letter={letter} />
    case "items":
      return <ExerciseItems block={block} />
    case "grid":
      return <AnswerGrid block={block} />
    case "matching":
      return <Matching block={block} />
    case "instructions":
      return <Instructions source={block.text} />
    case "word-bank":
      return (
        <ul lang="ff" className="my-4 flex flex-wrap gap-x-6 gap-y-1 italic">
          {block.words.map((word, index) => (
            <li key={index}>
              <InlineText source={word} />
            </li>
          ))}
        </ul>
      )
    case "conversation":
      return (
        <div lang="ff" className="my-4 space-y-2">
          {block.lines.map((line, index) => (
            <p key={index} className="flex items-baseline gap-3">
              <b className="font-sans text-sm">
                <InlineText source={line.speaker} />:
              </b>
              <span className="min-w-0">
                <InlineText source={line.text} />
              </span>
            </p>
          ))}
        </div>
      )
    case "statements":
      return (
        <ul lang="ff" className="my-4 columns-[17rem] gap-x-8">
          {block.lines.map((line, index) => (
            <li key={index}>
              <InlineText source={line} />
            </li>
          ))}
        </ul>
      )
    case "art-lines":
      return (
        <div className="my-5 max-w-full" style={{ width: drawingWidth(block.art) }}>
          <Drawing name={block.art} />
        </div>
      )
    case "columns":
      return (
        <ol className="book-numbered my-4">
          {block.columns.map((column, index) => (
            <li key={index}>
              <InlineText source={column.prompt} />
            </li>
          ))}
        </ol>
      )
    case "draw-panels":
      return (
        <ol lang="ff" className="my-4 space-y-1">
          {block.captions.map((caption, index) => (
            <li key={index}>
              <InlineText source={caption} />
            </li>
          ))}
        </ol>
      )
    // room to write or draw, which only paper needs
    case "lines":
    case "draw-box":
      return null
    default:
      throw new Error(`No style for ${block.type}`)
  }
}

type Props = {
  /** The block. */
  block: Block
  /** Where it sits in the chapter. */
  path: string
  /** An exercise's letter. */
  letter?: string
}
