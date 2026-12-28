import type { BlockOf, Markup } from "@/content/types"
import { cn } from "@/lib/utils"
import { Drawing } from "./Drawing"
import { InlineText } from "./InlineText"

/** A small drawing with lines about it on one side, or on both. */
export function Dialogue(
  /** What to show. */
  { block }: Props,
) {
  return (
    <div className="font-condensed my-6 flex flex-col gap-5 @xl:flex-row @xl:items-center">
      {block.right && <Side lines={block.lines} className="@xl:text-right" />}
      <Drawing name={block.art} className="w-72 max-w-full shrink-0" />
      <Side lines={block.right ?? block.lines} />
    </div>
  )
}

/** The lines on one side. */
function Side(
  /** What to show. */
  { lines, className }: SideProps,
) {
  return (
    <div lang="ff" className={cn("min-w-0 flex-1 space-y-1", className)}>
      {lines.map((line, index) => (
        <p key={index}>
          <InlineText source={line} />
        </p>
      ))}
    </div>
  )
}

type SideProps = {
  /** What it says. */
  lines: Markup[]
  /** Classes that place it. */
  className?: string
}

type Props = {
  /** The drawing and its lines. */
  block: BlockOf<"dialogue">
}
