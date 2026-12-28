import { useEffect, useRef } from "react"

/** Keep a native dialog open or closed; clicking outside its box closes it. */
export function useDialog(
  /** Whether it should be open. */
  open: boolean,
  /** Called when it closes itself. */
  onClose: () => void,
) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open && !ref.current?.open) ref.current?.showModal()
    if (!open && ref.current?.open) ref.current.close()
  }, [open])
  return {
    ref,
    onClose,
    onClick: (
      /** A click anywhere; one on the backdrop has the dialog itself as its target. */
      event: React.MouseEvent<HTMLDialogElement>,
    ) => {
      if (event.target === event.currentTarget) onClose()
    },
  }
}
