import type { EntryFormProps } from "@/features/Hero/features/EntrySheet/types/entryForm"
import {
  fromFormLocation,
  LOCATION_FIELD,
  toFormLocation,
} from "@/features/Hero/features/EntrySheet/utils/entryLocation"
import { focusFirstInvalid } from "@/features/Hero/features/EntrySheet/utils/focusFirstInvalid"
import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import { FieldGroup } from "@/ui/shadcn/field"
import { fromUtcDate, toUtcDate } from "@/utils/dateUtils"
import { useStore } from "@tanstack/react-form"
import { useLayoutEffect, useState } from "react"
import { createEducationSchema } from "../schemas/createEducationSchema"
import { createEducationApi, updateEducationApi } from "../services/education"
import type { EducationData } from "../types/educationData"

const EducationForm = ({
  entry,
  formId,
  onDirtyChange,
  onSave,
}: EntryFormProps<EducationData>) => {
  const [defaultValues] = useState(() => ({
    institute: entry?.institute ?? "",
    study: entry?.study ?? "",
    location: toFormLocation(entry),
    startDate: entry ? fromUtcDate(entry.startDate) : undefined,
    finishDate: entry?.finishDate ? fromUtcDate(entry.finishDate) : undefined,
    isOngoing: !!entry && !entry.finishDate,
  }))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: createEducationSchema },
    // Otherwise an error that no longer applies would block saving
    canSubmitWhenInvalid: true,
    onSubmitInvalid: () => focusFirstInvalid(formId),
    onSubmit: ({ value: { isOngoing, location, ...value } }) =>
      onSave(async () => {
        const education = {
          ...value,
          ...fromFormLocation(location, entry),
          startDate: toUtcDate(value.startDate as Date),
          finishDate:
            value.finishDate && !isOngoing ? toUtcDate(value.finishDate) : null,
        }
        if (entry) {
          await updateEducationApi({ id: entry.id, updatedData: education })
          return entry.id
        }
        const [created] = await createEducationApi(education)
        return created.id
      }),
  })

  const isDirty = useStore(form.store, (state) => !state.isDefaultValue)
  const startDate = useStore(form.store, (state) => state.values.startDate)
  const isOngoing = useStore(form.store, (state) => state.values.isOngoing)
  // Before the next key press, which may be Escape
  useLayoutEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange])

  /** For when changing another field may have solved the problem */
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
        <form.AppField name="study">
          {(field) => <field.Input label="Course Name / Study" />}
        </form.AppField>
        <div className="entry-field-pair">
          <form.AppField name="institute">
            {(field) => <field.Input label="Institute" />}
          </form.AppField>
          <form.AppField name="location">
            {(field) => <field.SearchableSelect {...LOCATION_FIELD} />}
          </form.AppField>
        </div>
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
            {(field) => <field.Checkbox label="I currently study here" />}
          </form.AppField>
        </div>
      </FieldGroup>
    </form>
  )
}

export default EducationForm
