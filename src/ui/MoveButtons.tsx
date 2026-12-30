import { Button } from "@/ui/shadcn/button"
import { ArrowLeft, ArrowRight } from "lucide-react"

export type Direction = "earlier" | "later"

/** The id of a move button, for giving it focus. */
const buttonId = (id: string, direction: Direction) => `${id}-move-${direction}`

/**
 * Moving an item drops keyboard focus, so call this once it is in its new place.
 * At either end of the list, the button for the other direction gets it.
 */
export function focusMoveButton(id: string, direction: Direction) {
  const find = (d: Direction) =>
    document.querySelector<HTMLButtonElement>(
      `#${CSS.escape(buttonId(id, d))}:not(:disabled)`
    )
  const target =
    find(direction) ?? find(direction === "earlier" ? "later" : "earlier")
  target?.focus()
}

interface MoveButtonsProps {
  /** Unique on the page, for focusMoveButton */
  id: string
  name: string
  index: number
  count: number
  onMove: (to: number, direction: Direction) => void
}

/** Moves an item along a list that the Admin can reorder */
const MoveButtons = ({ id, name, index, count, onMove }: MoveButtonsProps) => (
  <>
    <Button
      type="button"
      id={buttonId(id, "earlier")}
      variant="ghost"
      size="icon"
      className="pointer-coarse:size-11"
      disabled={index === 0}
      onClick={() => onMove(index - 1, "earlier")}
      aria-label={`Move ${name} earlier`}
    >
      <ArrowLeft />
    </Button>
    <Button
      type="button"
      id={buttonId(id, "later")}
      variant="ghost"
      size="icon"
      className="pointer-coarse:size-11"
      disabled={index === count - 1}
      onClick={() => onMove(index + 1, "later")}
      aria-label={`Move ${name} later`}
    >
      <ArrowRight />
    </Button>
  </>
)

export default MoveButtons
