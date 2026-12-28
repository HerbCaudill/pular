import { IconX } from "@tabler/icons-react"
import { hookedLetters } from "@/answers/hookedLetters"
import { useDialog } from "./useDialog"

/** The keyboard shortcuts, grouped by where they work. */
export function ShortcutsDialog(
  /** What to show. */
  { open, onClose }: Props,
) {
  const dialog = useDialog(open, onClose)
  return (
    <dialog
      {...dialog}
      aria-labelledby="shortcuts-title"
      className="bg-background m-auto w-96 max-w-[90vw] rounded-xl p-0 shadow-xl backdrop:bg-black/40"
    >
      <div className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="shortcuts-title" className="weight-subheading text-lg">
            Keyboard shortcuts
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="hover:bg-muted rounded-md p-1.5"
          >
            <IconX className="size-5" />
          </button>
        </div>
        {groups.map(({ title, shortcuts }) => (
          <section key={title} className="mt-4">
            <h3 className="text-muted-foreground weight-strong mb-1 text-sm">{title}</h3>
            <dl>
              {shortcuts.map(([keys, action]) => (
                <div key={action} className="flex items-center justify-between py-1.5">
                  <dt>{action}</dt>
                  <dd className="flex gap-1">
                    {keys.map(key => (
                      <kbd key={key}>{key}</kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </dialog>
  )
}

const groups: { title: string; shortcuts: [keys: string[], action: string][] }[] = [
  {
    title: "Anywhere",
    shortcuts: [
      [["/"], "Search"],
      [["?"], "Show these shortcuts"],
    ],
  },
  { title: "In a chapter", shortcuts: [[["←", "→"], "Previous or next chapter"]] },
  {
    title: "In an exercise",
    shortcuts: [
      [["Enter"], "Check, then next"],
      ...hookedLetters.map(({ letter, pair }): [string[], string] => [[...pair], letter]),
      [["Alt", "A"], "Show the answer"],
    ],
  },
  {
    title: "In search",
    shortcuts: [
      [["↑", "↓"], "Move through the results"],
      [["Enter"], "Open a result"],
      [["Esc"], "Leave the search"],
    ],
  },
]

type Props = {
  /** Whether it is showing. */
  open: boolean
  /** Called when it should go away. */
  onClose: () => void
}
