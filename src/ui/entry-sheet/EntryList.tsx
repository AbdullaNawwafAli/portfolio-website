import CrescentIcon from "@/ui/icons/CrescentIcon"
import { Button } from "@/ui/shadcn/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/ui/shadcn/empty"
import { type LucideIcon, Plus } from "lucide-react"
import type { ReactNode } from "react"
import EntryActions from "./EntryActions"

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
  /** For visitors: nothing can be changed */
  displayMode?: boolean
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
  displayMode,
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
          {!displayMode && (
            <EmptyDescription>
              What you add here is shown on your home page.
            </EmptyDescription>
          )}
        </EmptyHeader>
        {!displayMode && (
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
            displayMode ? null : (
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

export default EntryList
