import { use, useRef, useState } from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ChapterContext } from "./ChapterContext"
import { InlineText } from "./InlineText"
import { useAddress } from "./useAddress"

/** A footnote's number in the text, which opens the note beside it. */
export function FootnoteMark(
  /** What to show. */
  { number }: Props,
) {
  const address = useAddress()
  const [open, setOpen] = useState(false)
  const popup = useRef<HTMLDivElement>(null)
  const note = use(ChapterContext)?.footnotes?.[number - 1]
  if (!note) throw new Error(`No footnote ${number}`)
  const name = `Footnote ${number}`
  return (
    <sup id={address(`fn-${number}`)} className="book-footnote-mark">
      <Popover open={open} onOpenChange={setOpen}>
        {/* sup has no line height, so padding gives the number its box; the invisible edge makes it big enough to tap */}
        <PopoverTrigger
          aria-label={name}
          className="aria-expanded:bg-selected relative -my-[0.6em] rounded-sm px-0.5 py-[0.6em] after:absolute after:-inset-x-2.5 after:-inset-y-2 hover:underline"
        >
          {number}
        </PopoverTrigger>
        <PopoverContent
          ref={popup}
          // clear of the line the number sits above
          sideOffset={12}
          initialFocus={popup}
          aria-label={name}
          // a link in the note leads away from here
          onClick={event => (event.target as Element).closest("a") && setOpen(false)}
          className="book font-condensed w-96 px-4 py-3 text-base leading-snug"
        >
          <p>
            <InlineText source={note} />
          </p>
        </PopoverContent>
      </Popover>
    </sup>
  )
}

type Props = {
  /** Which of the chapter's footnotes it is, from one. */
  number: number
}
