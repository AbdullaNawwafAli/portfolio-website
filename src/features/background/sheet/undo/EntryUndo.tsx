import { Button } from "@/ui/shadcn/button"
import type { RefObject } from "react"

interface EntryUndoProps {
  /** The name of the entry that can be brought back, if any */
  name?: string
  buttonRef: RefObject<HTMLButtonElement | null>
  onUndo: () => void
}

/**
 * Offers to undo the latest delete. It is part of the sheet because the sheet is
 * modal: a toast outside it can't be used.
 */
const EntryUndo = ({ name, buttonRef, onUndo }: EntryUndoProps) => (
  <div role="status" className="entry-undo-region">
    {name !== undefined && (
      <div className="entry-undo">
        <span className="min-w-0 wrap-anywhere">{name} deleted</span>
        <Button
          ref={buttonRef}
          variant="outline"
          size="sm"
          className="pointer-coarse:h-11"
          onClick={onUndo}
          aria-label={`Undo deleting ${name}`}
        >
          Undo
        </Button>
      </div>
    )}
  </div>
)

export default EntryUndo
