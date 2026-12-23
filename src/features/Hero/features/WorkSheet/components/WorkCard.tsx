import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/ui/shadcn/card"
import { createWorkSchema } from "../schemas/createWorkSchema"
import {
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@/ui/shadcn/field"
import { toast } from "sonner"
import { Button } from "@/ui/shadcn/button"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { formatDateRange, fromUtcDate, toUtcDate } from "@/utils/dateUtils"
import ConfirmDeleteButton from "@/ui/ConfirmDeleteButton"
import { SquarePen } from "lucide-react"
import { createWorkApi, deleteWorkApi, updateWorkApi } from "../services/work"
import { WorkData, createWorkDataDto } from "../types/workData"

interface WorkCardProps {
  data?: WorkData
  formMode?: boolean
  onFormClose?: () => void
  setIsFormSubmitting?: (isFormSubmitting: boolean) => void
  editAllowed?: boolean
  onEdit?: () => void
}
const WorkCard = ({
  data,
  formMode,
  onFormClose,
  setIsFormSubmitting,
  editAllowed,
  onEdit,
}: WorkCardProps) => {
  const queryClient = useQueryClient()
  const { mutateAsync: saveWorkRecord } = useMutation({
    mutationFn: (value: createWorkDataDto) =>
      data
        ? updateWorkApi({ id: data.id, updatedData: value })
        : createWorkApi(value),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["work"] })
      onFormClose?.()
      toast("Work entry saved")
    },
  })

  const { mutate: deleteWorkRecord, isPending: isDeleting } = useMutation({
    mutationFn: (id: string) => deleteWorkApi({ id }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["work"] })
      toast("Work entry deleted")
    },
    onError: () => {
      toast.error("Failed to delete work entry. Please try again.")
    },
  })

  const [defaultValues] = useState(() => ({
    companyName: data?.companyName ?? "",
    jobTitle: data?.jobTitle ?? "",
    country: data?.country ?? "",
    city: data?.city ?? "",
    responsibilities: data?.responsibilities ?? [],
    startDate: data ? fromUtcDate(data.startDate) : undefined,
    finishDate: data?.finishDate ? fromUtcDate(data.finishDate) : undefined,
  }))

  const form = useAppForm({
    defaultValues,
    validators: {
      onSubmit: createWorkSchema,
    },
    onSubmit: async ({ value }) => {
      setIsFormSubmitting?.(true)
      try {
        await saveWorkRecord({
          ...value,
          startDate: toUtcDate(value.startDate as Date),
          finishDate: value.finishDate ? toUtcDate(value.finishDate) : null,
          responsibilities: value.responsibilities.filter((r) => r.trim()),
        })
      } catch {
        toast.error("Failed to save work entry. Please try again.")
      } finally {
        setIsFormSubmitting?.(false)
      }
    },
  })

  //Form mode when creating or editing an entry
  if (formMode) {
    return (
      <Card>
        <form
          id="work-form"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <CardContent>
            <FieldGroup>
              <form.AppField name="companyName">
                {(field) => <field.Input label="Company Name" />}
              </form.AppField>
              <form.AppField name="jobTitle">
                {(field) => <field.Input label="Job Title" />}
              </form.AppField>
              <form.AppField name="country">
                {(field) => <field.Input label="Country" />}
              </form.AppField>
              <form.AppField name="city">
                {(field) => <field.Input label="City" />}
              </form.AppField>

              <form.AppField name="startDate">
                {(field) => <field.DatePicker label="Start Date" />}
              </form.AppField>
              <form.AppField name="finishDate">
                {(field) => (
                  <field.DatePicker
                    label="Finish Date"
                    placeholder="Present"
                    clearable
                  />
                )}
              </form.AppField>

              <form.Field name="responsibilities" mode="array">
                {(field) => {
                  return (
                    <FieldSet>
                      <div className="flex justify-between gap-2 items-center">
                        <FieldContent>
                          <FieldLegend variant="label" className="mb-0">
                            Responsibilities
                          </FieldLegend>
                          <FieldDescription>
                            Add the responsibilities you had in this role.
                          </FieldDescription>
                          {field.state.meta.errors && (
                            <FieldError errors={field.state.meta.errors} />
                          )}
                        </FieldContent>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => field.pushValue("")}
                        >
                          Add Responsibility
                        </Button>
                      </div>
                      <FieldGroup>
                        {field.state.value.map((_, index) => (
                          <div key={index} className="flex flex-col gap-2">
                            <form.AppField name={`responsibilities[${index}]`}>
                              {(innerField) => (
                                <innerField.InputGroupTextArea label="Responsibility" />
                              )}
                            </form.AppField>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="self-end"
                              onClick={() => field.removeValue(index)}
                            >
                              Remove
                            </Button>
                          </div>
                        ))}
                      </FieldGroup>
                    </FieldSet>
                  )
                }}
              </form.Field>
            </FieldGroup>
          </CardContent>
        </form>
      </Card>
    )
  }

  if (!data) return null

  //default card
  return (
    <Card>
      <CardHeader>
        <CardTitle>{data.jobTitle}</CardTitle>
        <CardDescription>
          {data.companyName}, {data.city}, {data.country}
          <br />
          {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
        </CardDescription>
      </CardHeader>
      {data.responsibilities.length > 0 && (
        <CardContent>
          <ul className="list-disc space-y-1 pl-4">
            {data.responsibilities.map((resp, index) => (
              <li key={index}>{resp}</li>
            ))}
          </ul>
        </CardContent>
      )}
      {editAllowed && (
        <CardFooter className="gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onEdit}
            aria-label={`Edit ${data.jobTitle}`}
          >
            <SquarePen /> Edit
          </Button>
          <ConfirmDeleteButton
            name={data.jobTitle}
            description="This entry will be removed from your portfolio. You can't undo this."
            onConfirm={() => deleteWorkRecord(data.id)}
            disabled={isDeleting}
          />
        </CardFooter>
      )}
    </Card>
  )
}

export default WorkCard
