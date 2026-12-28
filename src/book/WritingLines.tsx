import { Written } from "./Written"

/** Empty lines to write on, one under another. */
export function WritingLines(
  /** What to show. */
  { count }: Props,
) {
  return Array.from({ length: count }, (_, index) => <Written key={index} source="" />)
}

type Props = {
  /** How many lines. */
  count: number
}
