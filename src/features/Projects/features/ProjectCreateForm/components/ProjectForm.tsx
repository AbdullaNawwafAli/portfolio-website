"use client"

import DiscardChangesDialog from "@/features/Hero/features/EntrySheet/components/DiscardChangesDialog"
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
import { Checkbox } from "@/ui/shadcn/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/ui/shadcn/field"
import { Input } from "@/ui/shadcn/input"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import { getThumbnail } from "@/features/Projects/utils/projectMedia"
import { fromUtcDate, toUtcDate } from "@/utils/dateUtils"
import { convertToBase64 } from "@/utils/fileUtils"
import { useStore } from "@tanstack/react-form"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Trash } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { type MouseEvent, useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import ProjectMediaField, {
  altInputId,
  isMissingAlt,
  type ProjectMediaFormItem,
} from "./ProjectMediaField"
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

  // The item that is open for editing, and first the one that leads the project page
  const [selectedMediaKey, setSelectedMediaKey] = useState<string | undefined>(
    () => getThumbnail(defaultValues.media)?.key
  )

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: createProjectSchema },
    // Otherwise an error that no longer applies would block saving
    canSubmitWhenInvalid: true,
    onSubmitInvalid: ({ value, formApi }) => {
      // Errors from an earlier try stop the form before it checks what was added since
      formApi.validateSync("submit")
      // Only the open item's fields can be seen and take focus
      const incomplete = value.media.find(isMissingAlt)
      if (incomplete) setSelectedMediaKey(incomplete.key)
      focusFirstInvalid(formId)
    },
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

  const isDirty = useStore(form.store, (state) => !state.isDefaultValue)
  const wasRefused = useStore(
    form.store,
    (state) => state.submissionAttempts > 0
  )

  useEffect(() => {
    if (!isDirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [isDirty])

  const [isLeaving, setIsLeaving] = useState(false)
  const leaveLink = useRef<HTMLAnchorElement>(null)
  const confirmLeaving = (e: MouseEvent<HTMLAnchorElement>) => {
    // Opening the link in a new tab loses nothing
    if (!isDirty || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    leaveLink.current = e.currentTarget
    setIsLeaving(true)
  }

  return (
    <>
      <div className="projects-header">
        <PageHeaderTypography>
          {data ? "Edit Project" : "New Project"}
        </PageHeaderTypography>
        <Button
          asChild
          variant="branch"
          className="branch-link-reverse px-0 text-base font-semibold has-[>svg]:px-0 pointer-coarse:h-11"
        >
          <Link href={returnHref} onClick={confirmLeaving}>
            <ArrowLeft /> {data ? "Back to project" : "All projects"}
          </Link>
        </Button>
      </div>

      <form
        id={formId}
        className="project-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <form.AppField name="name">
          {(field) => (
            <field.Input label="Name" className="project-form-name" />
          )}
        </form.AppField>

        {/* Not in array mode, which misses changes that keep the length */}
        <form.Field name="media">
          {(field) => (
            <ProjectMediaField
              items={field.state.value}
              onChange={field.handleChange}
              selectedKey={selectedMediaKey}
              onSelect={setSelectedMediaKey}
              errors={field.state.meta.errors}
              showMissing={wasRefused}
              renderItem={(index, actions) => {
                const item = field.state.value[index]
                const name = item.alt.trim() || `item ${index + 1}`

                return (
                  <>
                    <form.Field name={`media[${index}].alt`}>
                      {(alt) => (
                        <MediaTextInput
                          id={altInputId(item.key)}
                          label="Alt text"
                          placeholder="What it shows"
                          maxLength={50}
                          value={alt.state.value}
                          onChange={alt.handleChange}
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
                          errors={caption.state.meta.errors}
                        />
                      )}
                    </form.Field>
                    <div className="flex flex-wrap items-center gap-1">
                      {item.isThumbnail ? (
                        <Badge className="mr-auto h-8 rounded-none px-3 text-sm">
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
                        horizontal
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
                  </>
                )
              }}
            />
          )}
        </form.Field>

        <div className="project-form-columns">
          <div className="project-form-main">
            <form.AppField name="description">
              {(field) => (
                <field.InputGroupTextArea
                  label="Description"
                  className="lg:min-h-64"
                  maxLength={1024}
                />
              )}
            </form.AppField>
          </div>
          <div className="project-form-side">
            <div className="grid items-start gap-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-1 lg:gap-6 xl:grid-cols-2 xl:gap-4">
              <form.AppField name="startDate">
                {(field) => (
                  <field.DatePicker
                    label="Start date"
                    className="pointer-coarse:h-11"
                  />
                )}
              </form.AppField>
              <form.Subscribe selector={(state) => state.values.startDate}>
                {(startDate) => (
                  <form.AppField name="finishDate">
                    {(field) => (
                      <field.DatePicker
                        label="Finish date"
                        className="pointer-coarse:h-11"
                        placeholder="Present"
                        earliest={startDate}
                        clearable
                      />
                    )}
                  </form.AppField>
                )}
              </form.Subscribe>
            </div>

            <div className="grid items-start gap-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-1 lg:gap-6">
              <form.AppField name="liveUrl">
                {(field) => (
                  <field.Input
                    label="Live site (optional)"
                    type="url"
                    className="pointer-coarse:h-11"
                    placeholder="https://"
                  />
                )}
              </form.AppField>
              <form.AppField name="sourceUrl">
                {(field) => (
                  <field.Input
                    label="Source code (optional)"
                    type="url"
                    className="pointer-coarse:h-11"
                    placeholder="https://"
                  />
                )}
              </form.AppField>
            </div>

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
                      className="relative after:absolute after:-inset-3.5"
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
          </div>
        </div>

        <div className="project-form-bar">
          <Button
            variant="outline"
            type="button"
            className="pointer-coarse:h-11"
            asChild
          >
            <Link href={returnHref} onClick={confirmLeaving}>
              Cancel
            </Link>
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
        </div>
      </form>

      <DiscardChangesDialog
        open={isLeaving}
        onKeepEditing={() => setIsLeaving(false)}
        onDiscard={() => router.push(returnHref)}
        onClosed={() => leaveLink.current?.focus()}
      />
    </>
  )
}

interface MediaTextInputProps {
  id: string
  label: string
  placeholder?: string
  maxLength: number
  value: string
  onChange: (value: string) => void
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
