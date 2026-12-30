import { Button } from "@/ui/shadcn/button"
import { CardAction } from "@/ui/shadcn/card"
import { SquarePen, Trash } from "lucide-react"

interface EntryActionsProps {
  name: string
  onEdit: () => void
  onDelete: () => void
}

/** The Admin's buttons on an entry: edit and delete. */
const EntryActions = ({ name, onEdit, onDelete }: EntryActionsProps) => (
  <CardAction className="entry-actions">
    <Button
      variant="ghost"
      size="icon"
      className="entry-action"
      data-entry-edit
      onClick={onEdit}
      aria-label={`Edit ${name}`}
      title="Edit"
    >
      <SquarePen />
    </Button>
    <Button
      variant="ghost"
      size="icon"
      className="entry-action"
      onClick={onDelete}
      aria-label={`Delete ${name}`}
      title="Delete"
    >
      <Trash />
    </Button>
  </CardAction>
)

export default EntryActions
