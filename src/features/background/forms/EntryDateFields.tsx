import { withFieldGroup } from "@/ui/form/useAppForm"
import { useStore } from "@tanstack/react-form"
import type { EntryDateValues } from "./entryDates"

const defaultValues: EntryDateValues = {
  startDate: undefined,
  finishDate: undefined,
  isOngoing: false,
}

/**
 * The start date, finish date and Ongoing checkbox of an entry. Changing the
 * start date or Ongoing clears the finish date's error, which may no longer
 * apply.
 */
const EntryDateFields = withFieldGroup({
  defaultValues,
  props: { ongoingLabel: "" },
  render: function EntryDateFields({ group, ongoingLabel }) {
    const startDate = useStore(group.store, (state) => state.values.startDate)
    const isOngoing = useStore(group.store, (state) => state.values.isOngoing)

    const clearFinishError = () =>
      group.setFieldMeta("finishDate", (meta) => ({
        ...meta,
        errorMap: { ...meta.errorMap, onSubmit: undefined },
      }))

    return (
      <div className="flex flex-col gap-3">
        <div className="entry-field-pair">
          <group.AppField
            name="startDate"
            listeners={{ onChange: clearFinishError }}
          >
            {(field) => <field.DatePicker label="Start Date" />}
          </group.AppField>
          <group.AppField name="finishDate">
            {(field) => (
              <field.DatePicker
                label="Finish Date"
                placeholder={isOngoing ? "Present" : undefined}
                disabled={isOngoing}
                earliest={startDate}
              />
            )}
          </group.AppField>
        </div>
        <group.AppField
          name="isOngoing"
          listeners={{ onChange: clearFinishError }}
        >
          {(field) => <field.Checkbox label={ongoingLabel} />}
        </group.AppField>
      </div>
    )
  },
})

export default EntryDateFields
