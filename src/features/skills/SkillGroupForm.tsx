import type { EntryFormProps } from "@/ui/entry-sheet/types"
import { focusFirstInvalid } from "@/ui/form/focusFirstInvalid"
import { useAppForm } from "@/ui/form/useAppForm"
import { uploadFileToCloudinaryApi } from "@/services/cloudinary"
import { Button } from "@/ui/shadcn/button"
import {
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from "@/ui/shadcn/field"
import { Input } from "@/ui/shadcn/input"
import { convertToBase64 } from "@/utils/fileUtils"
import { useStore } from "@tanstack/react-form"
import { Plus, X } from "lucide-react"
import { useLayoutEffect, useState } from "react"
import { flushSync } from "react-dom"
import { createSkillsSchema } from "./schemas"
import { createSkillsApi, updateSkillsApi } from "./api"
import type { SkillGroupData } from "./types"
import SkillLogoInput from "./SkillLogoInput"

interface SkillFormItem {
  key: string
  /** Set when the skill already exists */
  id: string | undefined
  skillName: string
  skillLogo: File | undefined
  skillLogoCloudinaryId: string | undefined
}

/** A blank row for a new Skill. */
const emptySkill = (): SkillFormItem => ({
  key: crypto.randomUUID(),
  id: undefined,
  skillName: "",
  skillLogo: undefined,
  skillLogoCloudinaryId: undefined,
})

/** The id of a Skill's name field, for giving it focus. */
const nameId = (index: number) => `skills[${index}].skillName`

/**
 * The fields for adding or editing a Skill Group.
 *
 * - A group needs at least one Skill, so a new one starts with a blank row.
 * - Saving is allowed while there are errors, because one that no longer
 *   applies would otherwise block it.
 * - Unsaved changes are reported in a layout effect, to be in time for the next
 *   key press, which may be Escape.
 */
const SkillGroupForm = ({
  entry,
  formId,
  onDirtyChange,
  onSave,
}: EntryFormProps<SkillGroupData>) => {
  const [defaultValues] = useState(() => ({
    skillGroupName: entry?.skillGroupName ?? "",
    skills: entry
      ? entry.skills.map((skill): SkillFormItem => ({
          key: skill.id,
          id: skill.id,
          skillName: skill.skillName,
          skillLogo: undefined,
          skillLogoCloudinaryId: skill.skillLogoCloudinaryId,
        }))
      : [emptySkill()],
  }))

  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: createSkillsSchema },
    canSubmitWhenInvalid: true,
    onSubmitInvalid: () => focusFirstInvalid(formId),
    onSubmit: ({ value }) =>
      onSave(async () => {
        const skills = await Promise.all(
          value.skills.map(async (skill) => ({
            id: skill.id,
            skillName: skill.skillName,
            skillLogoCloudinaryId: skill.skillLogo
              ? await uploadLogo(skill.skillLogo)
              : (skill.skillLogoCloudinaryId as string),
          }))
        )
        const skillGroup = { skillGroupName: value.skillGroupName, skills }

        if (entry) {
          await updateSkillsApi({ id: entry.id, updatedData: skillGroup })
          return entry.id
        }
        const created = await createSkillsApi(skillGroup)
        return created.id
      }),
  })

  const isDirty = useStore(form.store, (state) => !state.isDefaultValue)
  useLayoutEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange])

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
        <form.AppField name="skillGroupName">
          {(field) => (
            <field.Input label="Skill Group" placeholder="e.g. Languages" />
          )}
        </form.AppField>

        <form.Field name="skills" mode="array">
          {(field) => (
            <FieldSet className="gap-3">
              <FieldLegend variant="label" className="mb-1">
                Skills
              </FieldLegend>
              <FieldDescription>
                Each skill needs a logo and a name.
              </FieldDescription>
              <ul className="entry-rows">
                {field.state.value.map((skill, index) => (
                  <li key={skill.key} className="flex items-start gap-2">
                    <form.AppField name={`skills[${index}].skillLogo`}>
                      {(logo) => (
                        <form.Field name={`skills[${index}].skillName`}>
                          {(name) => {
                            const errorId = `${skill.key}-error`
                            const isNameInvalid =
                              name.state.meta.isTouched &&
                              !name.state.meta.isValid
                            const errors = [
                              ...(logo.state.meta.isTouched
                                ? logo.state.meta.errors
                                : []),
                              ...(isNameInvalid ? name.state.meta.errors : []),
                            ]

                            return (
                              <>
                                <SkillLogoInput
                                  skillName={name.state.value}
                                  savedLogoId={skill.skillLogoCloudinaryId}
                                  errorId={errorId}
                                />
                                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                  <Input
                                    id={nameId(index)}
                                    className="pointer-coarse:h-11"
                                    placeholder="Skill name"
                                    aria-label={`Name of skill ${index + 1}`}
                                    aria-invalid={isNameInvalid}
                                    aria-describedby={
                                      isNameInvalid ? errorId : undefined
                                    }
                                    autoComplete="off"
                                    value={name.state.value}
                                    onBlur={name.handleBlur}
                                    onChange={(e) =>
                                      name.handleChange(e.target.value)
                                    }
                                  />
                                  <FieldError id={errorId} errors={errors} />
                                </div>
                              </>
                            )
                          }}
                        </form.Field>
                      )}
                    </form.AppField>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="entry-row-remove"
                      onClick={() => {
                        flushSync(() => {
                          field.removeValue(index)
                        })
                        const nearest = document.getElementById(
                          nameId(Math.max(index - 1, 0))
                        )
                        const addButton = document.getElementById("add-skill")
                        ;(nearest ?? addButton)?.focus()
                      }}
                      aria-label={`Remove ${skill.skillName.trim() || `skill ${index + 1}`}`}
                    >
                      <X />
                    </Button>
                  </li>
                ))}
              </ul>
              {field.state.meta.isTouched && (
                <FieldError errors={field.state.meta.errors} />
              )}
              <Button
                type="button"
                id="add-skill"
                variant="outline"
                size="sm"
                className="self-start pointer-coarse:h-11"
                onClick={() => {
                  const index = field.state.value.length
                  flushSync(() => {
                    field.pushValue(emptySkill())
                  })
                  document.getElementById(nameId(index))?.focus()
                }}
              >
                <Plus /> Add Skill
              </Button>
            </FieldSet>
          )}
        </form.Field>
      </FieldGroup>
    </form>
  )
}

/** Uploads a logo and returns its Cloudinary id. */
const uploadLogo = async (file: File): Promise<string> => {
  const { publicId } = await uploadFileToCloudinaryApi(
    await convertToBase64(file)
  )
  return publicId
}

export default SkillGroupForm
