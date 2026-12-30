import { workApi } from "@/features/background/api"
import { createWorkSchema } from "@/features/background/schemas"
import type { EntryFormProps } from "@/features/background/sheet/types"
import type { WorkData } from "@/features/background/types"
import { focusFirstInvalid } from "@/ui/form/focusFirstInvalid"
import { useAppForm } from "@/ui/form/useAppForm"
import { Button } from "@/ui/shadcn/button"
import { FieldDescription, FieldLegend, FieldSet } from "@/ui/shadcn/field"
import { InputGroup, InputGroupTextarea } from "@/ui/shadcn/input-group"
import { isComposing } from "@/utils/isComposing"
import { Plus, X } from "lucide-react"
import { useState } from "react"
import { flushSync } from "react-dom"
import { fromFormDates, toFormDates } from "./entryDates"
import EntryDateFields from "./EntryDateFields"
import EntryForm from "./EntryForm"
import {
  fromFormLocation,
  LOCATION_FIELD,
  toFormLocation,
} from "./entryLocation"

/** The id of a responsibility's text box, for giving it focus. */
const rowId = (index: number) => `responsibilities[${index}]`

/**
 * The fields for adding or editing a Work Entry.
 *
 * - Saving is allowed while there are errors, because one that no longer
 *   applies would otherwise block it.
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
    ...toFormDates(entry),
  }))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: createWorkSchema },
    canSubmitWhenInvalid: true,
    onSubmitInvalid: () => focusFirstInvalid(formId),
    onSubmit: ({ value }) =>
      onSave(() =>
        workApi.save(
          {
            companyName: value.companyName,
            jobTitle: value.jobTitle,
            responsibilities: value.responsibilities
              .map((responsibility) => responsibility.trim())
              .filter(Boolean),
            ...fromFormLocation(value.location, entry),
            ...fromFormDates(value),
          },
          entry?.id
        )
      ),
  })

  return (
    <form.AppForm>
      <EntryForm formId={formId} onDirtyChange={onDirtyChange}>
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
        <EntryDateFields
          form={form}
          fields={{
            startDate: "startDate",
            finishDate: "finishDate",
            isOngoing: "isOngoing",
          }}
          ongoingLabel="I currently work here"
        />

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
      </EntryForm>
    </form.AppForm>
  )
}

export default WorkForm
