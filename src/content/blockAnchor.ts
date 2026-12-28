/** The element id of a block or one of its rows, so search results can point straight at it. */
export function blockAnchor(
  /** Where the block sits: its section, its place there, and so on inwards. */
  path: string,
  /** Which row, if the block has rows. */
  row?: number | string,
) {
  return row === undefined ? `at-${path}` : `at-${path}-${row}`
}
