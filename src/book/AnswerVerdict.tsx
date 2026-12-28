import { IconCheck, IconX } from "@tabler/icons-react"
import type { ReactNode } from "react"
import { answerStore } from "@/answers/answerStore"
import { judgeAnswer } from "@/answers/judgeAnswer"
import type { AnswerSlot } from "@/answers/types"
import { useSavedAnswer } from "@/answers/useSavedAnswer"
import { verdictOn } from "@/answers/verdictOn"
import { cn } from "@/lib/utils"

/** How the reader's answer compares with ours, and ours if they have asked for it or need it. */
export function AnswerVerdict(
  /** What to show. */
  { slot, brief = false, inline = false }: Props,
) {
  const saved = useSavedAnswer(slot.id)
  const { answer, mode } = slot
  const verdict = verdictOn(slot, saved)
  if (!answer || (!verdict && !saved.shown)) return null

  // when only the spelling is off, the wording to show is the one the reader meant
  const meant =
    verdict === "spelling" &&
    answer.accept.find(wording => judgeAnswer(saved.text, { accept: [wording] }) === "spelling")
  const ours = meant || answer.accept[0]
  const right = verdict === "right" || verdict === "spelling"
  const text = <Ours text={ours} english={answer.english} />
  return (
    <span
      role="status"
      className={cn(
        "font-sans text-sm leading-snug not-italic",
        inline ? "mx-1 inline-block" : brief ? "flex items-center gap-1" : "mt-1 mb-2 flex gap-1.5",
      )}
    >
      {verdict &&
        (right ? (
          <IconCheck aria-label="Right" className="text-primary inline size-4.5 shrink-0" />
        ) : (
          // where other wordings are possible, only the reader can say whether theirs will do
          (mode === "exact" || brief) && (
            <IconX aria-label="Not quite" className="text-destructive inline size-4.5 shrink-0" />
          )
        ))}{" "}
      {brief ? (
        saved.shown && !right && <b>{ours}</b>
      ) : (
        <span className="min-w-0 whitespace-pre-line">
          {verdict === "right" ? (
            answer.english
          ) : verdict === "spelling" ? (
            <Labeled label="Right! It’s written">{text}</Labeled>
          ) : saved.shown || mode === "compare" ? (
            <Labeled label={mode === "example" ? "For example:" : verdict ? "Compare:" : "Answer:"}>
              {text}
            </Labeled>
          ) : (
            <button
              type="button"
              onClick={() => answerStore.set(slot.id, { shown: true })}
              className="text-link underline underline-offset-2"
            >
              Show answer
            </button>
          )}
        </span>
      )}
    </span>
  )
}

/** A few words, then our answer. */
function Labeled(
  /** What to show. */
  { label, children }: { label: string; children: ReactNode },
) {
  return (
    <>
      <span className="text-muted-foreground">{label}</span> {children}
    </>
  )
}

/** Our answer, and what it means if the exercise asks for that. */
function Ours(
  /** What to show. */
  { text, english }: { text: string; english?: string },
) {
  return (
    <>
      <span className="weight-strong">{text}</span>
      {english && <span> ({english})</span>}
    </>
  )
}

type Props = {
  /** Where the answer is written. */
  slot: AnswerSlot
  /** Whether there is only room for a mark. */
  brief?: boolean
  /** Whether it follows a gap in a sentence. */
  inline?: boolean
}
