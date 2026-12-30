import { educationApi } from "@/features/background/api"
import { createEducationSchema } from "@/features/background/schemas"
import type { EntryFormProps } from "@/features/background/sheet/types"
import type { EducationData } from "@/features/background/types"
import { focusFirstInvalid } from "@/ui/form/focusFirstInvalid"
import { useAppForm } from "@/ui/form/useAppForm"
import { useState } from "react"
import { fromFormDates, toFormDates } from "./entryDates"
import EntryDateFields from "./EntryDateFields"
import EntryForm from "./EntryForm"
import {
  fromFormLocation,
  LOCATION_FIELD,
  toFormLocation,
} from "./entryLocation"

/**
 * The fields for adding or editing an Education Entry. Saving is allowed while
 * there are errors, because one that no longer applies would otherwise block it.
 */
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
    ...toFormDates(entry),
  }))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: createEducationSchema },
    canSubmitWhenInvalid: true,
    onSubmitInvalid: () => focusFirstInvalid(formId),
    onSubmit: ({ value }) =>
      onSave(() =>
        educationApi.save(
          {
            institute: value.institute,
            study: value.study,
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
        <EntryDateFields
          form={form}
          fields={{
            startDate: "startDate",
            finishDate: "finishDate",
            isOngoing: "isOngoing",
          }}
          ongoingLabel="I currently study here"
        />
      </EntryForm>
    </form.AppForm>
  )
}

export default EducationForm
