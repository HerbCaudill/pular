/** The field after this one in the same exercise, if there is one. */
export function nextField(
  /** A field for an answer. */
  field: Element,
) {
  const fields = [
    ...(field.closest("[data-exercise]")?.querySelectorAll<HTMLElement>("[data-answer]") ?? []),
  ]
  return fields[fields.indexOf(field as HTMLElement) + 1]
}
