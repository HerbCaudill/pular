import type { Note } from "@/content/types"
import { blockAnchor } from "@/content/blockAnchor"
import { cn } from "@/lib/utils"
import { Drawing } from "./Drawing"
import { Icon } from "./Icon"
import { InlineText } from "./InlineText"
import { useAddress } from "./useAddress"

/** A note beside the text, or boxed within it where there is no room for a margin. */
export function MarginNote(
  /** What to show. */
  { note, path }: Props,
) {
  const address = useAddress()
  const { icon, label } = kinds[note.icon]
  return (
    <aside className="book-margin">
      {note.title && (
        <p className="book-serif-title mb-4 font-serif text-xl">
          <InlineText source={note.title} />
        </p>
      )}
      {/* the label's last line stands level with the foot of its drawing */}
      <p className="weight-subheading mb-3 flex items-baseline-last gap-2.5 font-sans text-xs leading-tight tracking-wider uppercase">
        <Icon name={icon} className={icon === "key" ? "h-4" : "h-7"} />
        <span className="whitespace-pre">{label}</span>
      </p>
      {note.blocks.map((block, index) => {
        const id = address(blockAnchor(`${path}-${index}`))
        switch (block.type) {
          case "heading":
            return (
              <h4 key={index} id={address(block.id)} className="book-ruled mt-4 mb-2 text-base">
                <InlineText source={block.text} />
              </h4>
            )
          case "p":
            // a new explanation stands clear of the examples before it
            return (
              <p
                key={index}
                id={id}
                className={cn("my-2", note.blocks[index - 1]?.type === "phrase" && "mt-6")}
              >
                <InlineText source={block.text} />
              </p>
            )
          case "proverb":
            return (
              <div key={index} id={id} className="my-4">
                <p lang="ff" className="font-hand text-3xl leading-[0.95] font-normal">
                  <InlineText source={block.pular} />
                </p>
                <p className="mt-3 font-light italic">
                  <InlineText source={block.english} />
                </p>
              </div>
            )
          case "phrase":
            return (
              <div key={index} id={id} className="my-2">
                <p lang="ff" className="weight-strong">
                  <InlineText source={block.pular} />
                </p>
                <p className="font-light italic">
                  <InlineText source={block.english} />
                </p>
              </div>
            )
          case "list":
            return (
              <ul key={index} className="book-list my-2">
                {block.items.map((item, row) => (
                  <li key={row} id={address(blockAnchor(`${path}-${index}`, row))}>
                    <InlineText source={item} />
                  </li>
                ))}
              </ul>
            )
          case "art-title":
            return (
              <p
                key={index}
                className="bg-foreground text-background weight-subheading mt-3 mb-2 px-2 py-0.5 font-sans text-xs uppercase"
              >
                <InlineText source={block.text} />
              </p>
            )
          case "art":
            return <Drawing key={index} name={block.art} className="max-w-56" />
          default:
            throw new Error(`No margin style for ${block.type}`)
        }
      })}
    </aside>
  )
}

/** Each kind of note's drawing and label. Every label is set on two lines. */
const kinds = {
  wisdom: { icon: "cow", label: "Ancient wisdom\nof the Fulɓe" },
  key: { icon: "key", label: "Key\nwords" },
  culture: { icon: "hut", label: "Cultural\nnotes" },
  note: { icon: "lightbulb", label: "Please\nnote" },
} as const

type Props = {
  /** The note. */
  note: Note
  /** Where it sits in the chapter. */
  path: string
}
