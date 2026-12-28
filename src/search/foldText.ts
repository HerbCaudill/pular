import { foldCharacter } from "./foldCharacter"

/** Reduce text to plain lowercase letters, so that `b` finds `ɓ` and `yial` finds `yi’al`. */
export function foldText(
  /** Pular, English or French text. */
  text: string,
) {
  return [...text].map(foldCharacter).join("")
}
