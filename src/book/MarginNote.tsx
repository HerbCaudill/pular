import type { Note } from "@/content/types"
import { blockAnchor } from "@/content/blockAnchor"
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
      <p className="mb-3 flex items-center gap-2.5 font-sans text-xs leading-tight font-extrabold tracking-wider uppercase">
        <Icon name={icon} className={icon === "key" ? "h-4" : "h-7"} />
        <span className="max-w-[9em]">{label}</span>
      </p>
      {note.blocks.map((block, index) => {
        const id = address(blockAnchor(`${path}-${index}`))
        switch (block.type) {
          case "heading":
            return (
              <h4
                key={index}
                id={address(block.id)}
                className="book-ruled mt-4 mb-2 text-base tracking-wide uppercase"
              >
                <InlineText source={block.text} />
              </h4>
            )
          case "p":
            return (
              <p key={index} id={id} className="my-2">
                <InlineText source={block.text} />
              </p>
            )
          case "proverb":
            return (
              <div key={index} id={id} className="my-4">
                <p lang="ff" className="font-hand text-3xl leading-[0.95] font-normal">
                  <InlineText source={block.pular} />
                </p>
                <p className="mt-3 font-bold">
                  <InlineText source={block.english} />
                </p>
              </div>
            )
          case "phrase":
            return (
              <div key={index} id={id} className="my-2">
                <p lang="ff" className="font-bold">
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
                className="bg-foreground text-background mt-3 mb-2 px-2 py-0.5 font-sans text-xs font-extrabold uppercase"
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

const kinds = {
  wisdom: { icon: "cow", label: "Ancient wisdom of the Fulɓe" },
  key: { icon: "key", label: "Key words" },
  culture: { icon: "hut", label: "Cultural notes" },
  note: { icon: "lightbulb", label: "Please note" },
} as const

type Props = {
  /** The note. */
  note: Note
  /** Where it sits in the chapter. */
  path: string
}
