import { describe, expect, it } from "vitest"
import { judgeAnswer } from "../judgeAnswer"

describe("judging an answer", () => {
  it("overlooks capitals, punctuation and extra spaces", () => {
    expect(judge("  ko ɓe  tato ", "Ko ɓe tato.")).toBe("right")
  })

  it("takes any of the wordings we list", () => {
    expect(judge("Mi maraa cewɗi", "Mi jogaaki cewɗi.", "Mi maraa cewɗi.")).toBe("right")
  })

  it("tells a slip of spelling, such as a missing hook or apostrophe, from a wrong answer", () => {
    expect(judge("Hiɓe e jam", "Hiɓe e jam.")).toBe("right")
    expect(judge("Hibe e jam", "Hiɓe e jam.")).toBe("spelling")
    expect(judge("yial", "yi’al")).toBe("spelling")
    expect(judge("noogay e jeenay", "noogay e jeetati")).toBe("different")
  })

  it("doesn’t mind a straight apostrophe", () => {
    expect(judge("yi'al", "yi’al")).toBe("right")
  })

  it("minds a missing long vowel or double consonant, which make other words", () => {
    expect(judge("O alaa ka sudu", "O alaa ka suudu.")).toBe("different")
  })

  it("lets the reader add or leave out yes and no, but not swap them", () => {
    expect(judge("Ko ɓe rewɓe", "Hii-hi, ko ɓe rewɓe.")).toBe("right")
    expect(judge("Hii-hi, ko ɓe rewɓe", "Ko ɓe rewɓe.")).toBe("right")
    expect(judge("Hii-hi, wonaa ɓe rewɓe", "O’o, wonaa ɓe rewɓe.")).toBe("different")
  })

  it("leaves out a translation in parentheses", () => {
    expect(judge("Hiɓe e jam. (They are well.)", "Hiɓe e jam.")).toBe("right")
  })

  it("takes English contractions either way", () => {
    expect(judge("I can not speak Pular", "I can’t speak Pular.")).toBe("right")
    expect(judge("They won't go", "They will not go.")).toBe("right")
    expect(judge("He’s there", "He is there.")).toBe("right")
  })

  it("takes “those” for “these”, which Pular doesn’t always tell apart", () => {
    expect(judge("those towns", "these towns")).toBe("right")
  })
})

/** Judge an answer against the wordings we accept. */
const judge = (
  /** What the reader wrote. */
  text: string,
  /** What we accept. */
  ...accept: string[]
) => judgeAnswer(text, { accept })
