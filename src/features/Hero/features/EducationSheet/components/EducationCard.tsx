import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/ui/shadcn/card"
import { FieldGroup } from "@/ui/shadcn/field"
import { toast } from "sonner"
import { Button } from "@/ui/shadcn/button"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { formatDateRange, fromUtcDate, toUtcDate } from "@/utils/dateUtils"
import ConfirmDeleteButton from "@/ui/ConfirmDeleteButton"
import { SquarePen } from "lucide-react"
import { createEducationSchema } from "../schemas/createEducationSchema"
import {
  createEducationApi,
  deleteEducationApi,
  updateEducationApi,
} from "../services/education"
import { EducationData, createEducationDataDto } from "../types/educationData"

interface EducationCardProps {
  data?: EducationData
  formMode?: boolean
  onFormClose?: () => void
  setIsFormSubmitting?: (isFormSubmitting: boolean) => void
  editAllowed?: boolean
  onEdit?: () => void
}
const EducationCard = ({
  data,
  formMode,
  onFormClose,
  setIsFormSubmitting,
  editAllowed,
  onEdit,
}: EducationCardProps) => {
  const queryClient = useQueryClient()
  const { mutateAsync: saveEducationRecord } = useMutation({
    mutationFn: (value: createEducationDataDto) =>
      data
        ? updateEducationApi({ id: data.id, updatedData: value })
        : createEducationApi(value),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["education"] })
      onFormClose?.()
      toast("Education entry saved")
    },
  })

  const { mutate: deleteEducationRecord, isPending: isDeleting } = useMutation({
    mutationFn: (id: string) => deleteEducationApi({ id }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["education"] })
      toast("Education entry deleted")
    },
    onError: () => {
      toast.error("Failed to delete education entry. Please try again.")
    },
  })

  const [defaultValues] = useState(() => ({
    institute: data?.institute ?? "",
    study: data?.study ?? "",
    country: data?.country ?? "",
    startDate: data ? fromUtcDate(data.startDate) : undefined,
    finishDate: data?.finishDate ? fromUtcDate(data.finishDate) : undefined,
  }))

  const form = useAppForm({
    defaultValues,
    validators: {
      onSubmit: createEducationSchema,
    },
    onSubmit: async ({ value }) => {
      setIsFormSubmitting?.(true)
      try {
        await saveEducationRecord({
          ...value,
          startDate: toUtcDate(value.startDate as Date),
          finishDate: value.finishDate ? toUtcDate(value.finishDate) : null,
        })
      } catch {
        toast.error("Failed to save education entry. Please try again.")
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
          id="education-form"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <CardContent>
            <FieldGroup>
              <form.AppField name="institute">
                {(field) => <field.Input label="Institute" />}
              </form.AppField>
              <form.AppField name="study">
                {(field) => <field.Input label="Course Name / Study" />}
              </form.AppField>
              <form.AppField name="country">
                {(field) => <field.Input label="Country" />}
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
        <CardTitle>{data.study}</CardTitle>
        <CardDescription>
          {data.institute}, {data.country}
          <br />
          {formatDateRange(data.startDate, data.finishDate, "MMM yyyy")}
        </CardDescription>
      </CardHeader>
      {editAllowed && (
        <CardFooter className="gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onEdit}
            aria-label={`Edit ${data.study}`}
          >
            <SquarePen /> Edit
          </Button>
          <ConfirmDeleteButton
            name={data.study}
            description="This entry will be removed from your portfolio. You can't undo this."
            onConfirm={() => deleteEducationRecord(data.id)}
            disabled={isDeleting}
          />
        </CardFooter>
      )}
    </Card>
  )
}

export default EducationCard
