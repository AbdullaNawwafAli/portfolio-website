"use client"

import { focusFirstInvalid } from "@/features/Hero/features/EntrySheet/utils/focusFirstInvalid"
import { MAX_FEATURED_PROJECTS } from "@/features/Projects/constants/featured"
import { createProjectSchema } from "@/features/Projects/features/ProjectCreateForm/schemas/createProjectSchema"
import createProjectsQueryOptions from "@/features/Projects/hooks/createProjectsQueryOptions"
import {
  createProjectApi,
  updateProjectApi,
} from "@/features/Projects/services/projects"
import {
  createProjectDataDto,
  ProjectData,
  ProjectMediaDto,
  ProjectTagDto,
} from "@/features/Projects/types/projectData"
import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import { uploadFileToCloudinaryApi } from "@/services/cloudinary"
import MoveButtons from "@/ui/MoveButtons"
import { Badge } from "@/ui/shadcn/badge"
import { Button } from "@/ui/shadcn/button"
import { Card, CardContent, CardFooter } from "@/ui/shadcn/card"
import { Checkbox } from "@/ui/shadcn/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/ui/shadcn/field"
import { Input } from "@/ui/shadcn/input"
import { fromUtcDate, toUtcDate } from "@/utils/dateUtils"
import { convertToBase64 } from "@/utils/fileUtils"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Trash } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useRef, useState } from "react"
import { toast } from "sonner"
import ProjectMediaField, {
  altInputId,
  type ProjectMediaFormItem,
} from "./ProjectMediaField"
import ProjectMediaPreview from "./ProjectMediaPreview"
import ProjectTagsField from "./ProjectTagsField"

const formId = "project-form"

interface ProjectFormProps {
  /** The project to edit. Leave out to create a new one. */
  data?: ProjectData
}

const ProjectForm = ({ data }: ProjectFormProps) => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const returnHref = data ? `/admin-projects/${data.id}` : "/admin-projects"

  const { data: featuredElsewhere = 0 } = useQuery(
    createProjectsQueryOptions({
      select: (projects) =>
        projects.filter(
          (project) =>
            project.featuredPosition !== null && project.id !== data?.id
        ).length,
    })
  )
  const isFeaturedFull = featuredElsewhere >= MAX_FEATURED_PROJECTS

  // Keeps what was uploaded, so that trying again after a failed save doesn't
  // upload it twice
  const uploadedIds = useRef(new Map<string, string>())
  const uploadMediaItem = async (
    item: ProjectMediaFormItem
  ): Promise<ProjectMediaDto> => {
    let cloudinaryId = item.cloudinaryId ?? uploadedIds.current.get(item.key)
    if (!cloudinaryId) {
      const { publicId } = await uploadFileToCloudinaryApi(
        await convertToBase64(item.file as File),
        { resource_type: item.type === "vid" ? "video" : "image" }
      )
      cloudinaryId = publicId as string
      uploadedIds.current.set(item.key, cloudinaryId)
    }
    return {
      cloudinaryId,
      type: item.type,
      description: item.description,
      alt: item.alt,
      isThumbnail: item.isThumbnail,
    }
  }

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
    liveUrl: data?.liveUrl ?? "",
    sourceUrl: data?.sourceUrl ?? "",
    featured: !!data?.featuredPosition,
    media: (data?.media ?? []).map((item): ProjectMediaFormItem => ({
      key: item.id,
      file: undefined,
      cloudinaryId: item.cloudinaryId,
      type: item.type,
      description: item.description ?? "",
      alt: item.alt,
      isThumbnail: item.isThumbnail,
    })),
    tags: (data?.tags ?? []).map(({ text, skillId }): ProjectTagDto => ({
      text,
      skillId,
    })),
  }))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: createProjectSchema },
    // Otherwise an error that no longer applies would block saving
    canSubmitWhenInvalid: true,
    onSubmitInvalid: () => focusFirstInvalid(formId),
    onSubmit: async ({ value }) => {
      try {
        await saveProject({
          name: value.name,
          description: value.description,
          startDate: toUtcDate(value.startDate as Date),
          finishDate: value.finishDate ? toUtcDate(value.finishDate) : null,
          liveUrl: value.liveUrl || null,
          sourceUrl: value.sourceUrl || null,
          featured: value.featured,
          media: await Promise.all(value.media.map(uploadMediaItem)),
          tags: value.tags,
        })
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to save project. Please try again."
        )
      }
    },
  })

  return (
    <Card className="w-full max-w-3xl">
      <form
        id={formId}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <CardContent>
          <FieldGroup>
            <form.AppField name="name">
              {(field) => <field.Input label="Name" />}
            </form.AppField>

            <form.AppField name="description">
              {(field) => (
                <field.InputGroupTextArea
                  label="Description"
                  maxLength={1024}
                />
              )}
            </form.AppField>

            <div className="grid items-start gap-7 sm:grid-cols-2 sm:gap-4">
              <form.AppField name="startDate">
                {(field) => <field.DatePicker label="Start date" />}
              </form.AppField>
              <form.Subscribe selector={(state) => state.values.startDate}>
                {(startDate) => (
                  <form.AppField name="finishDate">
                    {(field) => (
                      <field.DatePicker
                        label="Finish date"
                        placeholder="Present"
                        earliest={startDate}
                        clearable
                      />
                    )}
                  </form.AppField>
                )}
              </form.Subscribe>
            </div>

            <div className="grid items-start gap-7 sm:grid-cols-2 sm:gap-4">
              <form.AppField name="liveUrl">
                {(field) => (
                  <field.Input
                    label="Live site (optional)"
                    type="url"
                    placeholder="https://"
                  />
                )}
              </form.AppField>
              <form.AppField name="sourceUrl">
                {(field) => (
                  <field.Input
                    label="Source code (optional)"
                    type="url"
                    placeholder="https://"
                  />
                )}
              </form.AppField>
            </div>

            {/* Not in array mode, which misses changes that keep the length */}
            <form.Field name="media">
              {(field) => (
                <ProjectMediaField
                  items={field.state.value}
                  onChange={field.handleChange}
                  errors={field.state.meta.errors}
                  renderItem={(index, actions) => {
                    const item = field.state.value[index]
                    const name = item.alt.trim() || `item ${index + 1}`

                    return (
                      <>
                        <ProjectMediaPreview item={item} />
                        <div className="flex min-w-0 flex-1 flex-col gap-4">
                          <form.Field name={`media[${index}].alt`}>
                            {(alt) => (
                              <MediaTextInput
                                id={altInputId(item.key)}
                                label="Alt text"
                                placeholder="What it shows"
                                maxLength={50}
                                value={alt.state.value}
                                onChange={alt.handleChange}
                                onBlur={alt.handleBlur}
                                errors={alt.state.meta.errors}
                              />
                            )}
                          </form.Field>
                          <form.Field name={`media[${index}].description`}>
                            {(caption) => (
                              <MediaTextInput
                                id={`media-${item.key}-caption`}
                                label="Caption (optional)"
                                maxLength={255}
                                value={caption.state.value}
                                onChange={caption.handleChange}
                                onBlur={caption.handleBlur}
                                errors={caption.state.meta.errors}
                              />
                            )}
                          </form.Field>
                          <div className="flex flex-wrap items-center gap-1">
                            {item.isThumbnail ? (
                              <Badge className="mr-auto h-8 px-3 text-sm">
                                Thumbnail
                              </Badge>
                            ) : (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="mr-auto pointer-coarse:h-11"
                                onClick={actions.onChooseThumbnail}
                                aria-label={`Use ${name} as thumbnail`}
                              >
                                Use as thumbnail
                              </Button>
                            )}
                            <MoveButtons
                              id={item.key}
                              name={name}
                              index={index}
                              count={field.state.value.length}
                              onMove={actions.onMove}
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="pointer-coarse:size-11"
                              onClick={actions.onRemove}
                              aria-label={`Remove ${name}`}
                            >
                              <Trash />
                            </Button>
                          </div>
                        </div>
                      </>
                    )
                  }}
                />
              )}
            </form.Field>

            <form.Field name="tags">
              {(field) => (
                <ProjectTagsField
                  tags={field.state.value}
                  onChange={field.handleChange}
                  errors={field.state.meta.errors}
                />
              )}
            </form.Field>

            <form.Field name="featured">
              {(field) => {
                const isDisabled = isFeaturedFull && !field.state.value

                return (
                  <Field orientation="horizontal" data-disabled={isDisabled}>
                    <Checkbox
                      id="featured"
                      checked={field.state.value}
                      disabled={isDisabled}
                      onBlur={field.handleBlur}
                      onCheckedChange={(checked) =>
                        field.handleChange(checked === true)
                      }
                      aria-describedby="featured-description"
                    />
                    <FieldContent>
                      <FieldLabel htmlFor="featured">Featured</FieldLabel>
                      <FieldDescription id="featured-description">
                        {isDisabled
                          ? `${MAX_FEATURED_PROJECTS} projects are already featured. Remove one on the projects page first.`
                          : "Shown first, and on the home page. Change the order on the projects page."}
                      </FieldDescription>
                    </FieldContent>
                  </Field>
                )
              }}
            </form.Field>
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2 pt-10">
          <Button
            variant="outline"
            type="button"
            className="pointer-coarse:h-11"
            asChild
          >
            <Link href={returnHref}>Cancel</Link>
          </Button>
          <form.Subscribe selector={(state) => state.isSubmitting}>
            {(isSubmitting) => (
              <Button
                type="submit"
                className="pointer-coarse:h-11"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Saving…"
                  : data
                    ? "Save changes"
                    : "Create project"}
              </Button>
            )}
          </form.Subscribe>
        </CardFooter>
      </form>
    </Card>
  )
}

interface MediaTextInputProps {
  id: string
  label: string
  placeholder?: string
  maxLength: number
  value: string
  onChange: (value: string) => void
  onBlur: () => void
  errors: Array<{ message?: string } | undefined>
}

const MediaTextInput = ({
  id,
  label,
  errors,
  onChange,
  ...props
}: MediaTextInputProps) => {
  const isInvalid = errors.length > 0

  return (
    <Field data-invalid={isInvalid} className="gap-1.5">
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        className="pointer-coarse:h-11"
        autoComplete="off"
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={isInvalid}
        aria-describedby={isInvalid ? `${id}-error` : undefined}
        {...props}
      />
      <FieldError id={`${id}-error`} errors={errors} />
    </Field>
  )
}

export default ProjectForm
