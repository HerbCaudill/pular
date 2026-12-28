/** Type a letter into a field where the cursor is, as if it had been on the keyboard. */
export function insertLetter(
  /** The field. */
  field: HTMLInputElement | HTMLTextAreaElement,
  /** The letter. */
  letter: string,
) {
  if (field.readOnly) return
  const { selectionStart, selectionEnd, value } = field
  field.setRangeText(letter, selectionStart ?? value.length, selectionEnd ?? value.length, "end")
  field.dispatchEvent(new Event("input", { bubbles: true }))
}
