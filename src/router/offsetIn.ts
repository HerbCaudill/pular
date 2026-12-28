/** How far an element is from the top of what scrolls, wherever that is scrolled to. */
export function offsetIn(
  /** The element that scrolls. */
  scroller: HTMLElement,
  /** Something in it. */
  element: Element,
) {
  const [outer, inner] = [scroller, element].map(each => each.getBoundingClientRect().top)
  return inner - outer + scroller.scrollTop
}
