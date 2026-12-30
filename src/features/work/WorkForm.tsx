import type { EntryFormProps } from "@/ui/entry-sheet/types"
import {
  fromFormLocation,
  LOCATION_FIELD,
  toFormLocation,
} from "@/ui/entry-sheet/entryLocation"
import { focusFirstInvalid } from "@/ui/form/focusFirstInvalid"
import { useAppForm } from "@/ui/form/useAppForm"
import { Button } from "@/ui/shadcn/button"
import {
  FieldDescription,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@/ui/shadcn/field"
import { InputGroup, InputGroupTextarea } from "@/ui/shadcn/input-group"
import { fromUtcDate, toUtcDate } from "@/utils/dateUtils"
import { isComposing } from "@/utils/isComposing"
import { useStore } from "@tanstack/react-form"
import { Plus, X } from "lucide-react"
import { useLayoutEffect, useState } from "react"
import { flushSync } from "react-dom"
import { createWorkSchema } from "./schemas"
import { createWorkApi, updateWorkApi } from "./api"
import type { WorkData } from "./types"

/** The id of a responsibility's text box, for giving it focus. */
const rowId = (index: number) => `responsibilities[${index}]`

/**
 * The fields for adding or editing a Work Entry.
 *
 * - Saving is allowed while there are errors, because one that no longer
 *   applies would otherwise block it. Changing the start date or Ongoing clears
 *   the finish date's error for the same reason.
 * - Unsaved changes are reported in a layout effect, to be in time for the next
 *   key press, which may be Escape.
 * - In the responsibilities, Enter starts the next one and Backspace removes an
 *   empty one.
 */
const WorkForm = ({
  entry,
  formId,
  onDirtyChange,
  onSave,
}: EntryFormProps<WorkData>) => {
  const [defaultValues] = useState(() => ({
    companyName: entry?.companyName ?? "",
    jobTitle: entry?.jobTitle ?? "",
    location: toFormLocation(entry),
    responsibilities: entry?.responsibilities ?? [],
    startDate: entry ? fromUtcDate(entry.startDate) : undefined,
    finishDate: entry?.finishDate ? fromUtcDate(entry.finishDate) : undefined,
    isOngoing: !!entry && !entry.finishDate,
  }))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: createWorkSchema },
    canSubmitWhenInvalid: true,
    onSubmitInvalid: () => focusFirstInvalid(formId),
    onSubmit: ({ value: { isOngoing, location, ...value } }) =>
      onSave(async () => {
        const work = {
          ...value,
          ...fromFormLocation(location, entry),
          startDate: toUtcDate(value.startDate as Date),
          finishDate:
            value.finishDate && !isOngoing ? toUtcDate(value.finishDate) : null,
          responsibilities: value.responsibilities
            .map((responsibility) => responsibility.trim())
            .filter(Boolean),
        }
        if (entry) {
          await updateWorkApi({ id: entry.id, updatedData: work })
          return entry.id
        }
        const [created] = await createWorkApi(work)
        return created.id
      }),
  })

  const isDirty = useStore(form.store, (state) => !state.isDefaultValue)
  const startDate = useStore(form.store, (state) => state.values.startDate)
  const isOngoing = useStore(form.store, (state) => state.values.isOngoing)
  useLayoutEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange])

  const clearFinishError = () =>
    form.setFieldMeta("finishDate", (meta) => ({
      ...meta,
      errorMap: { ...meta.errorMap, onSubmit: undefined },
    }))

  return (
    <form
      id={formId}
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      <FieldGroup>
        <div className="entry-field-pair">
          <form.AppField name="companyName">
            {(field) => <field.Input label="Company Name" />}
          </form.AppField>
          <form.AppField name="jobTitle">
            {(field) => <field.Input label="Job Title" />}
          </form.AppField>
        </div>
        <form.AppField name="location">
          {(field) => <field.SearchableSelect {...LOCATION_FIELD} />}
        </form.AppField>
        <div className="flex flex-col gap-3">
          <div className="entry-field-pair">
            <form.AppField
              name="startDate"
              listeners={{ onChange: clearFinishError }}
            >
              {(field) => <field.DatePicker label="Start Date" />}
            </form.AppField>
            <form.AppField name="finishDate">
              {(field) => (
                <field.DatePicker
                  label="Finish Date"
                  placeholder={isOngoing ? "Present" : undefined}
                  disabled={isOngoing}
                  earliest={startDate}
                />
              )}
            </form.AppField>
          </div>
          <form.AppField
            name="isOngoing"
            listeners={{ onChange: clearFinishError }}
          >
            {(field) => <field.Checkbox label="I currently work here" />}
          </form.AppField>
        </div>

        <form.Field name="responsibilities" mode="array">
          {(field) => {
            const addRow = (index: number) => {
              flushSync(() => {
                field.insertValue(index, "")
              })
              document.getElementById(rowId(index))?.focus()
            }
            const removeRow = (index: number) => {
              flushSync(() => {
                field.removeValue(index)
              })
              const nearest = document.getElementById(
                rowId(Math.max(index - 1, 0))
              )
              const addButton = document.getElementById("add-responsibility")
              ;(nearest ?? addButton)?.focus()
            }

            return (
              <FieldSet className="gap-3">
                <FieldLegend variant="label" className="mb-1">
                  Responsibilities
                </FieldLegend>
                <FieldDescription>
                  Optional. Press Enter to start the next one.
                </FieldDescription>
                {field.state.value.length > 0 && (
                  <ul className="entry-rows">
                    {field.state.value.map((_, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <form.Field name={`responsibilities[${index}]`}>
                          {(row) => (
                            <InputGroup>
                              <InputGroupTextarea
                                id={rowId(index)}
                                aria-label={`Responsibility ${index + 1}`}
                                rows={1}
                                className="field-sizing-content min-h-9 py-1.5"
                                value={row.state.value}
                                onBlur={row.handleBlur}
                                onChange={(e) =>
                                  row.handleChange(
                                    e.target.value.replace(/\s*\n\s*/g, " ")
                                  )
                                }
                                onKeyDown={(e) => {
                                  if (isComposing(e)) return
                                  if (e.key === "Enter") {
                                    e.preventDefault()
                                    if (row.state.value.trim())
                                      addRow(index + 1)
                                  }
                                  if (
                                    e.key === "Backspace" &&
                                    !row.state.value
                                  ) {
                                    e.preventDefault()
                                    removeRow(index)
                                  }
                                }}
                              />
                            </InputGroup>
                          )}
                        </form.Field>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="entry-row-remove"
                          onClick={() => removeRow(index)}
                          aria-label={`Remove responsibility ${index + 1}`}
                        >
                          <X />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
                <Button
                  type="button"
                  id="add-responsibility"
                  variant="outline"
                  size="sm"
                  className="self-start pointer-coarse:h-11"
                  onClick={() => addRow(field.state.value.length)}
                >
                  <Plus /> Add Responsibility
                </Button>
              </FieldSet>
            )
          }}
        </form.Field>
      </FieldGroup>
    </form>
  )
}

export default WorkForm
