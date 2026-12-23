"use client"

import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import { createProjectSchema } from "@/features/Projects/features/ProjectCreateForm/schemas/createProjectSchema"
import {
  createProjectApi,
  updateProjectApi,
} from "@/features/Projects/services/projects"
import { uploadFileToCloudinaryApi } from "@/services/cloudinary"
import { convertToBase64 } from "@/utils/fileUtils"
import {
  createProjectDataDto,
  ProjectData,
  ProjectMediaDto,
} from "@/features/Projects/types/projectData"
import { Button } from "@/ui/shadcn/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/ui/shadcn/card"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/ui/shadcn/field"
import { Input } from "@/ui/shadcn/input"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { fromUtcDate, toUtcDate } from "@/utils/dateUtils"
import ProjectMediaField, { ProjectMediaFormItem } from "./ProjectMediaField"
import ProjectTagsField from "./ProjectTagsField"
import { useState } from "react"

interface ProjectFormProps {
  /** The project to edit. Leave out to create a new one. */
  data?: ProjectData
}

const ProjectForm = ({ data }: ProjectFormProps) => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [isFormSubmitting, setIsFormSubmitting] = useState(false)
  const returnHref = data ? `/admin-projects/${data.id}` : "/admin-projects"

  const { mutateAsync: saveProject } = useMutation({
    mutationFn: (value: createProjectDataDto) =>
      data
        ? updateProjectApi({ id: data.id, updatedData: value })
        : createProjectApi(value),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["projects"] }),
        queryClient.invalidateQueries({ queryKey: ["project"] }),
      ])
      toast("Project saved")
      router.push(returnHref)
    },
  })

  const [defaultValues] = useState(() => ({
    name: data?.name ?? "",
    description: data?.description ?? "",
    startDate: data ? fromUtcDate(data.startDate) : undefined,
    finishDate: data?.finishDate ? fromUtcDate(data.finishDate) : undefined,
    order: data?.order ?? 0,
    featured: data?.featured ?? false,
    media: (data?.media ?? []).map((item, index): ProjectMediaFormItem => ({
      file: undefined,
      cloudinaryId: item.cloudinaryId,
      type: item.type,
      description: item.description,
      alt: item.alt,
      order: index,
    })),
    tags: (data?.tags ?? []).map((tag) => tag.text),
  }))

  const form = useAppForm({
    defaultValues,
    validators: {
      onSubmit: createProjectSchema,
    },
    onSubmit: async ({ value }) => {
      setIsFormSubmitting(true)
      try {
        await saveProject({
          name: value.name,
          description: value.description,
          startDate: toUtcDate(value.startDate as Date),
          finishDate: value.finishDate ? toUtcDate(value.finishDate) : null,
          order: value.order,
          featured: value.featured,
          media: await Promise.all(value.media.map(uploadMediaItem)),
          tags: value.tags,
        })
      } catch {
        toast.error("Failed to save project. Please try again.")
      } finally {
        setIsFormSubmitting(false)
      }
    },
  })

  return (
    <Card className="w-full max-w-none h-full max-h-none">
      <form
        id="project-form"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <CardHeader>
          <CardTitle className="font-sans">Project Details</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-2">
          <FieldGroup>
            <form.AppField name="name">
              {(field) => <field.Input label="Project Name" />}
            </form.AppField>

            <form.AppField name="description">
              {(field) => (
                <field.InputGroupTextArea
                  label="Description"
                  maxLength={1024}
                />
              )}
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

            <form.AppField name="order">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldContent>
                      <FieldLabel htmlFor="order">Display Order</FieldLabel>
                      <FieldDescription>
                        Lower numbers appear first.
                      </FieldDescription>
                    </FieldContent>
                    <Input
                      id="order"
                      name="order"
                      type="number"
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) =>
                        field.handleChange(Number(e.target.value) || 0)
                      }
                      aria-invalid={isInvalid}
                      autoComplete="off"
                    />
                    {isInvalid && (
                      <FieldError errors={field.state.meta.errors} />
                    )}
                  </Field>
                )
              }}
            </form.AppField>

            <form.AppField name="featured">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched && !field.state.meta.isValid

                return (
                  <Field orientation="horizontal">
                    <FieldContent>
                      <FieldLabel htmlFor="featured">Featured</FieldLabel>
                      <FieldDescription>
                        Featured projects are displayed on the home page.
                      </FieldDescription>
                      {isInvalid && (
                        <FieldError errors={field.state.meta.errors} />
                      )}
                    </FieldContent>
                    <Input
                      id="featured"
                      type="checkbox"
                      className="size-4"
                      checked={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.checked)}
                      aria-invalid={isInvalid}
                    />
                  </Field>
                )
              }}
            </form.AppField>

            <form.Field name="tags" mode="array">
              {(field) => (
                <ProjectTagsField
                  tags={field.state.value}
                  onAdd={(tag) => field.pushValue(tag)}
                  onRemove={(index) => field.removeValue(index)}
                  fieldErrors={field.state.meta.errors}
                />
              )}
            </form.Field>

            <form.Field name="media" mode="array">
              {(field) => (
                <ProjectMediaField
                  items={field.state.value}
                  onAdd={(item) => field.pushValue(item)}
                  onRemove={(index) =>
                    field.setValue(
                      withOrder(field.state.value.filter((_, i) => i !== index))
                    )
                  }
                  onMove={(from, to) => {
                    const next = [...field.state.value]
                    next.splice(to, 0, ...next.splice(from, 1))
                    field.setValue(withOrder(next))
                  }}
                  fieldErrors={field.state.meta.errors}
                />
              )}
            </form.Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="flex gap-2 justify-end pt-10">
          <Button
            variant="outline"
            type="button"
            className="capitalize font-sans"
            asChild
          >
            <Link href={returnHref}>Cancel</Link>
          </Button>

          <Button
            type="submit"
            className="capitalize font-sans"
            disabled={isFormSubmitting}
          >
            {isFormSubmitting
              ? "Saving..."
              : data
                ? "Save Changes"
                : "Create Project"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

const withOrder = (media: ProjectMediaFormItem[]) =>
  media.map((item, index) => ({ ...item, order: index }))

const uploadMediaItem = async ({
  file,
  cloudinaryId,
  ...item
}: ProjectMediaFormItem): Promise<ProjectMediaDto> => {
  if (!file) return { ...item, cloudinaryId: cloudinaryId as string }

  const { publicId } = await uploadFileToCloudinaryApi(
    await convertToBase64(file),
    { resource_type: item.type === "vid" ? "video" : "image" }
  )
  return { ...item, cloudinaryId: publicId }
}

export default ProjectForm
