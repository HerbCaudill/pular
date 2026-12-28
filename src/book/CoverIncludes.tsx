import cover from "../../content/cover.json"
import drawings from "../../content/drawings.json"
import { Icon, type IconName } from "./Icon"
import { InlineText } from "./InlineText"

/** What the book holds, as the cover lists it: one centered run of text with a little drawing before each thing. */
export function CoverIncludes(
  /** What to show. */
  { className }: Props,
) {
  return (
    <ul className={className}>
      {includes.map(({ icon, text }) => (
        <li key={text} className="mx-2 inline-block whitespace-nowrap">
          {icon && (
            <Icon
              name={icon}
              className="mr-1.5 inline align-middle"
              style={{ height: `${drawings[`icon-${icon}`].height * ICON_SCALE}em` }}
            />
          )}
          <span className="[&_b]:font-sans [&_b]:font-extrabold">
            <InlineText source={text} />
          </span>
        </li>
      ))}
    </ul>
  )
}

const includes = cover.includes as { icon?: IconName; text: string }[]

/** The little drawings share one scale, so each keeps its size beside the others. The same as in pdf/front.typ. */
const ICON_SCALE = 0.034

type Props = {
  /** Classes for the list. */
  className?: string
}
