import CrescentIcon from "@/ui/icons/CrescentIcon"
import { Button } from "@/ui/shadcn/button"
import { CardAction } from "@/ui/shadcn/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/shadcn/empty"
import { type LucideIcon, Plus, SquarePen, Trash } from "lucide-react"
import type { ReactNode } from "react"

export interface EntryListProps<T extends { id: string }> {
  title: string
  /** What one entry is called, in lower case: "work entry" */
  noun: string
  /** Shown while there are no entries */
  Icon: LucideIcon
  entries: T[]
  /** Highlights the entry that was just saved */
  savedId: string | null
  getName: (entry: T) => string
  /** The actions are left out for visitors */
  renderCard: (entry: T, actions: ReactNode) => ReactNode
  /** For entries with dates: lists them on a timeline, marking the Ongoing ones */
  isOngoing?: (entry: T) => boolean
  /** Adds the buttons to change the entries */
  isAdmin: boolean
  onAdd: () => void
  onEdit: (entry: T) => void
  onDelete: (entry: T) => void
}

/** The entries in a sheet, or an invitation to add the first one. */
const EntryList = <T extends { id: string }>({
  title,
  noun,
  Icon,
  entries,
  savedId,
  getName,
  renderCard,
  isOngoing,
  isAdmin,
  onAdd,
  onEdit,
  onDelete,
}: EntryListProps<T>) => {
  if (entries.length === 0) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Icon />
          </EmptyMedia>
          <EmptyTitle>No {title.toLowerCase()} added yet</EmptyTitle>
          {isAdmin && (
            <EmptyDescription>
              What you add here is shown on your home page.
            </EmptyDescription>
          )}
        </EmptyHeader>
        {isAdmin && (
          <EmptyContent>
            <Button data-entry-add onClick={onAdd}>
              <Plus /> Add your first {noun}
            </Button>
          </EmptyContent>
        )}
      </Empty>
    )
  }

  return (
    <ul className="entry-list" data-timeline={isOngoing ? "" : undefined}>
      {entries.map((entry) => (
        <li
          key={entry.id}
          className="entry-item"
          data-entry-id={entry.id}
          data-saved={entry.id === savedId || undefined}
          data-ongoing={isOngoing?.(entry) || undefined}
        >
          {isOngoing && <CrescentIcon className="entry-marker" />}
          {renderCard(
            entry,
            isAdmin && (
              <EntryActions
                name={getName(entry)}
                onEdit={() => onEdit(entry)}
                onDelete={() => onDelete(entry)}
              />
            )
          )}
        </li>
      ))}
    </ul>
  )
}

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

export default EntryList
