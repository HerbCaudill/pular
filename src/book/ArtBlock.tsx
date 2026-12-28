import drawings from "../../content/drawings.json"
import { blockAnchor } from "@/content/blockAnchor"
import type { BlockOf, DrawingSize } from "@/content/types"
import { InlineText } from "./InlineText"
import { Drawing } from "./Drawing"
import { DrawingBlanks } from "./DrawingBlanks"
import { drawingWidth } from "./drawingWidth"
import { SidewaysScroller } from "./SidewaysScroller"
import { useAddress } from "./useAddress"

/** A drawing with its caption, and the lines under each of its panels if it has them. */
export function ArtBlock(
  /** What to show. */
  { block, path, panels, panelsPath = "" }: Props,
) {
  const address = useAddress()
  if (block.intoMargin)
    return (
      <figure className="book-into-margin">
        <Drawing name={block.art} />
        {block.caption && (
          <figcaption className="font-condensed weight-label text-base leading-snug">
            <InlineText source={block.caption} />
          </figcaption>
        )}
      </figure>
    )
  const width = drawingWidth(block.art)
  // one with gaps to fill in has to be large enough to write in
  const { blanks }: DrawingSize = drawings[block.art as keyof typeof drawings]
  const figure = (
    <figure>
      <div className="[container-type:inline-size] relative max-w-full" style={{ width }}>
        <Drawing name={block.art} />
        <DrawingBlanks name={block.art} path={path} />
      </div>
      {block.caption && (
        <figcaption className="font-condensed weight-label mt-2 text-base">
          <InlineText source={block.caption} />
        </figcaption>
      )}
      {panels && (
        <div
          id={address(blockAnchor(panelsPath))}
          lang="ff"
          className="font-condensed mt-3 grid gap-3 text-base leading-snug"
          style={{
            gridTemplateColumns: (panels.spans ?? panels.panels.map(() => 1))
              .map(span => `${span}fr`)
              .join(" "),
          }}
        >
          {panels.panels.map((lines, index) => (
            <div key={index}>
              {lines.map((line, index) => (
                <p key={index} className={line.reply ? "ml-5" : ""}>
                  <InlineText source={line.text} />
                </p>
              ))}
            </div>
          ))}
        </div>
      )}
    </figure>
  )
  return (
    <div className="my-6">
      {width === "100%" || blanks ? <SidewaysScroller>{figure}</SidewaysScroller> : figure}
    </div>
  )
}

type Props = {
  /** The drawing. */
  block: BlockOf<"art">
  /** Where it sits in the chapter. */
  path: string
  /** What is said under each panel. */
  panels?: BlockOf<"panels">
  /** Where those lines sit in the chapter. */
  panelsPath?: string
}
