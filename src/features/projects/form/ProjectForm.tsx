"use client"

import { createProjectApi, updateProjectApi } from "@/features/projects/api"
import { createProjectSchema } from "@/features/projects/schemas"
import type {
  createProjectDataDto,
  ProjectData,
} from "@/features/projects/types"
import { getThumbnail } from "@/features/projects/utils/projectMedia"
import DiscardChangesDialog from "@/ui/DiscardChangesDialog"
import { focusFirstInvalid } from "@/ui/form/focusFirstInvalid"
import { useAppForm } from "@/ui/form/useAppForm"
import { Button } from "@/ui/shadcn/button"
import PageHeaderTypography from "@/ui/typography/PageHeaderTypography"
import { toUtcDate } from "@/utils/dateUtils"
import { useStore } from "@tanstack/react-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { toast } from "sonner"
import FeaturedCheckbox from "./FeaturedCheckbox"
import MediaItemButtons from "./MediaItemButtons"
import MediaTextInput from "./MediaTextInput"
import { toFormValues } from "./projectFormValues"
import ProjectMediaField, {
  altInputId,
  isMissingAlt,
} from "./ProjectMediaField"
import ProjectTagsField from "./ProjectTagsField"
import { useLeaveGuard } from "./useLeaveGuard"
import { useMediaUpload } from "./useMediaUpload"

const formId = "project-form"

interface ProjectFormProps {
  /** The project to edit. Leave out to create a new one. */
  data?: ProjectData
}

/**
 * The page for creating or editing a Project.
 *
 * - The media item open for editing starts as the thumbnail. A refused save
 *   opens the first one without alt text, since only the open item's fields can
 *   be seen and take focus.
 * - Saving is allowed while there are errors, because one that no longer applies
 *   would otherwise block it. A refused save is then validated once more, since
 *   errors from an earlier try hide problems in what was added after it.
 * - The media field isn't in array mode, which misses changes that keep the length.
 */
const ProjectForm = ({ data }: ProjectFormProps) => {
  const router = useRouter()
  const queryClient = useQueryClient()
  const returnHref = data ? `/admin-projects/${data.id}` : "/admin-projects"

  const uploadMediaItem = useMediaUpload()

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

  const [defaultValues] = useState(() => toFormValues(data))

  const [selectedMediaKey, setSelectedMediaKey] = useState<string | undefined>(
    () => getThumbnail(defaultValues.media)?.key
  )

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: createProjectSchema },
    canSubmitWhenInvalid: true,
    onSubmitInvalid: ({ value, formApi }) => {
      formApi.validateSync("submit")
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

  const { guardLink, dialogProps } = useLeaveGuard(isDirty)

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
          <Link href={returnHref} onClick={guardLink}>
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
                    <MediaItemButtons
                      item={item}
                      index={index}
                      count={field.state.value.length}
                      actions={actions}
                    />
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
              {(field) => (
                <FeaturedCheckbox
                  projectId={data?.id}
                  checked={field.state.value}
                  onChange={field.handleChange}
                  onBlur={field.handleBlur}
                />
              )}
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
            <Link href={returnHref} onClick={guardLink}>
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
        {...dialogProps}
        onDiscard={() => router.push(returnHref)}
      />
    </>
  )
}

export default ProjectForm
