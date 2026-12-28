import { IconX } from "@tabler/icons-react"
import { ChapterList } from "./ChapterList"
import { useDialog } from "./useDialog"

/** The chapter list as a drawer, for screens too narrow to keep it in view. */
export function ChapterDrawer(
  /** What to show. */
  { open, onClose }: Props,
) {
  const dialog = useDialog(open, onClose)
  return (
    <dialog
      {...dialog}
      aria-label="Chapters"
      className="bg-sidebar fixed inset-y-0 left-0 m-0 h-full max-h-none w-80 max-w-[85vw] p-0 shadow-xl backdrop:bg-black/40"
    >
      <div className="flex h-full flex-col">
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="hover:bg-hover m-2 flex size-11 shrink-0 items-center justify-center self-end rounded-md"
        >
          <IconX className="size-6" />
        </button>
        <div className="-mt-6 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">
          {open && <ChapterList onFollow={onClose} />}
        </div>
      </div>
    </dialog>
  )
}

type Props = {
  /** Whether it is showing. */
  open: boolean
  /** Called when it should go away. */
  onClose: () => void
}
