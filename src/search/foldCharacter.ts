/** One character without its hook or accent; apostrophes vanish and punctuation becomes a space. */
export function foldCharacter(
  /** A single character. */
  character: string,
) {
  const plain = character.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
  if (/^['’‘ʼ]$/.test(plain)) return ""
  return HOOKED[plain] ?? plain.replace(/[^\p{L}\p{N}]/gu, " ")
}

const HOOKED: Record<string, string> = { ɓ: "b", ɗ: "d", ƴ: "y", ŋ: "n" }
