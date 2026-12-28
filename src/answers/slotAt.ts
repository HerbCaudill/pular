/** The address of a place to write, which the components and `findSlots` both make this way. */
export function slotAt(
  /** Where the block sits in the chapter. */
  path: string,
  /** Its place in the block, such as its row, column and line. */
  ...place: number[]
) {
  return [path, ...place].join("/")
}
