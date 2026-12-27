import { Button } from "@/ui/shadcn/button"
import { ArrowDown, ArrowUp } from "lucide-react"

type Direction = "up" | "down"

const buttonId = (id: string, direction: Direction) => `${id}-move-${direction}`

/**
 * Moving a row drops keyboard focus, so call this once it is in its new place.
 * At either end of the list, the button for the other direction gets it.
 */
export function focusMoveButton(id: string, direction: Direction) {
  const find = (d: Direction) =>
    document.querySelector<HTMLButtonElement>(
      `#${CSS.escape(buttonId(id, d))}:not(:disabled)`
    )
  const target = find(direction) ?? find(direction === "up" ? "down" : "up")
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

/** Moves a row up or down a list that the Admin can reorder */
const MoveButtons = ({ id, name, index, count, onMove }: MoveButtonsProps) => (
  <>
    <Button
      type="button"
      id={buttonId(id, "up")}
      variant="ghost"
      size="icon"
      className="pointer-coarse:size-11"
      disabled={index === 0}
      onClick={() => onMove(index - 1, "up")}
      aria-label={`Move ${name} up`}
    >
      <ArrowUp />
    </Button>
    <Button
      type="button"
      id={buttonId(id, "down")}
      variant="ghost"
      size="icon"
      className="pointer-coarse:size-11"
      disabled={index === count - 1}
      onClick={() => onMove(index + 1, "down")}
      aria-label={`Move ${name} down`}
    >
      <ArrowDown />
    </Button>
  </>
)

export default MoveButtons
