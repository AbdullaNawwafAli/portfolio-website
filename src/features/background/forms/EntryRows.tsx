import { Button } from "@/ui/shadcn/button"
import {
  FieldDescription,
  FieldError,
  FieldLegend,
  FieldSet,
} from "@/ui/shadcn/field"
import { Plus, X } from "lucide-react"
import type { ReactNode } from "react"
import { flushSync } from "react-dom"

interface RowActions {
  /** Adds a row at this place */
  addRow: (index: number) => void
  removeRow: (index: number) => void
}

interface EntryRowsProps<T> {
  legend: string
  description: string
  /** What one row is called, in lower case: "skill" */
  noun: string
  rows: T[]
  errors?: Array<{ message?: string } | undefined>
  /** The id of a row's text box, for giving it focus */
  inputId: (index: number) => string
  getKey: (row: T, index: number) => string | number
  /** Names a row for its remove button */
  getName: (row: T, index: number) => string
  onInsert: (index: number) => void
  onRemove: (index: number) => void
  renderRow: (index: number, actions: RowActions) => ReactNode
}

/**
 * A list in a form that rows are added to and removed from. Focus goes to a new
 * row, and after removing one to the row before it, or else the Add button. The
 * changes use flushSync, so that what gets focus is on the page.
 */
const EntryRows = <T,>({
  legend,
  description,
  noun,
  rows,
  errors,
  inputId,
  getKey,
  getName,
  onInsert,
  onRemove,
  renderRow,
}: EntryRowsProps<T>) => {
  const addButtonId = `add-${noun}`

  const addRow = (index: number) => {
    flushSync(() => onInsert(index))
    document.getElementById(inputId(index))?.focus()
  }

  const removeRow = (index: number) => {
    flushSync(() => onRemove(index))
    const nearest = document.getElementById(inputId(Math.max(index - 1, 0)))
    const target = nearest ?? document.getElementById(addButtonId)
    target?.focus()
  }

  return (
    <FieldSet className="gap-3">
      <FieldLegend variant="label" className="mb-1">
        {legend}
      </FieldLegend>
      <FieldDescription>{description}</FieldDescription>
      {rows.length > 0 && (
        <ul className="entry-rows">
          {rows.map((row, index) => (
            <li key={getKey(row, index)} className="flex items-start gap-2">
              {renderRow(index, { addRow, removeRow })}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="entry-row-remove"
                onClick={() => removeRow(index)}
                aria-label={`Remove ${getName(row, index)}`}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <FieldError errors={errors} />
      <Button
        type="button"
        id={addButtonId}
        variant="outline"
        size="sm"
        className="self-start capitalize pointer-coarse:h-11"
        onClick={() => addRow(rows.length)}
      >
        <Plus /> Add {noun}
      </Button>
    </FieldSet>
  )
}

export default EntryRows
