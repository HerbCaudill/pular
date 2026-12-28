import { nodesText } from "./nodesText"
import { parseMarkup } from "./parseMarkup"

/** The words of a marked-up string as the web edition shows them, without any styling. */
export function markupText(
  /** Text in the book's inline markup. */
  source: string,
) {
  return nodesText(parseMarkup(source)).replace(/\s+/g, " ").trim()
}
