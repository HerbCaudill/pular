import type { Block } from "@/content/types"
import { ArtBlock } from "./ArtBlock"
import { BlockView } from "./BlockView"
import { listsTogether } from "./listsTogether"
import { Vocabulary } from "./Vocabulary"

/** Some blocks in order, with each cartoon's lines kept under its panels and neighboring lists in line. */
export function BlockList(
  /** What to show. */
  { blocks, path }: Props,
) {
  let exercises = 0
  return blocks.map((block, index) => {
    const [before, after] = [blocks[index - 1], blocks[index + 1]]
    if (block.type === "panels" && before?.type === "art") return null
    if (block.type === "art")
      return (
        <ArtBlock
          key={index}
          block={block}
          path={`${path}-${index}`}
          panels={after?.type === "panels" ? after : undefined}
          panelsPath={`${path}-${index + 1}`}
        />
      )
    if (block.type === "vocab")
      return (
        <Vocabulary
          key={index}
          block={block}
          path={`${path}-${index}`}
          together={listsTogether(blocks, index)}
        />
      )
    const letter = block.type === "exercise" ? LETTERS[exercises++] : undefined
    return <BlockView key={index} block={block} path={`${path}-${index}`} letter={letter} />
  })
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

type Props = {
  /** The blocks. */
  blocks: Block[]
  /** Where they sit in the chapter. */
  path: string
}
