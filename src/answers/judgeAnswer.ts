import type { KeyAnswer } from "@/content/types"
import { foldText } from "@/search/foldText"
import type { Verdict } from "./types"

/** Compare a reader's answer with ours. */
export function judgeAnswer(
  /** What the reader wrote. */
  text: string,
  /** Our answer. */
  answer: KeyAnswer,
): Verdict {
  const written = wordings(text)
  const accepted = answer.accept.map(wordings)
  // a yes or no on both sides has to agree, so the shortened forms only ever meet a full one
  const meets = (plain: (text: string) => string) =>
    accepted.some(ours =>
      [
        [written.full, ours.full],
        [written.full, ours.short],
        [written.short, ours.full],
      ].some(([a, b]) => plain(a) === plain(b)),
    )
  if (meets(text => text)) return "right"
  if (meets(text => foldText(text).replaceAll(" ", ""))) return "spelling"
  return "different"
}

/** An answer in plain form, with and without a yes or no at the start. */
const wordings = (
  /** Text as written. */
  text: string,
) => {
  const full = simplify(text)
  return { full, short: full.replace(/^(hii hi|eyyo|o'o) /, "") }
}

/** Leave out whatever doesn't make an answer right or wrong. */
const simplify = (
  /** Text as written. */
  text: string,
) =>
  CONTRACTIONS.reduce(
    (text, [short, long]) => text.replace(short, long),
    text
      .normalize("NFC")
      .toLowerCase()
      .replace(/\([^)]*\)/g, " ")
      .replace(/[’‘ʼ]/g, "'")
      .replace(/[^\p{L}\p{N}']+/gu, " ")
      .trim(),
  )

/** English words that can be written in two ways, and the one we compare. */
const CONTRACTIONS: [RegExp, string][] = [
  [/\bcan't\b|\bcannot\b/g, "can not"],
  [/\bwon't\b/g, "will not"],
  [/n't\b/g, " not"],
  [/\blet's\b/g, "let us"],
  [/'ll\b/g, " will"],
  [/'re\b/g, " are"],
  [/'ve\b/g, " have"],
  [/\bi'm\b/g, "i am"],
  [/'s\b/g, " is"],
  [/\bthose\b/g, "these"],
]
