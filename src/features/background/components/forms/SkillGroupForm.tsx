import { skillsApi } from "@/features/background/data/api"
import {
  createSkillsSchema,
  type SkillGroupData,
} from "@/features/background/data/schemas"
import type { EntryFormProps } from "@/features/background/components/forms/shared/EntryForm"
import { focusFirstInvalid } from "@/ui/form/focusFirstInvalid"
import { useAppForm } from "@/ui/form/useAppForm"
import { uploadFile } from "@/lib/cloudinary"
import { FieldError } from "@/ui/shadcn/field"
import { Input } from "@/ui/shadcn/input"
import { useState } from "react"
import EntryForm from "./shared/EntryForm"
import EntryRows from "./shared/EntryRows"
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
              ? await uploadFile(skill.skillLogo)
              : (skill.skillLogoCloudinaryId as string),
          }))
        )
        return skillsApi.save(
          { skillGroupName: value.skillGroupName, skills },
          entry?.id
        )
      }),
  })

  return (
    <form.AppForm>
      <EntryForm formId={formId} onDirtyChange={onDirtyChange}>
        <form.AppField name="skillGroupName">
          {(field) => (
            <field.Input label="Skill Group" placeholder="e.g. Languages" />
          )}
        </form.AppField>

        <form.Field name="skills" mode="array">
          {(field) => (
            <EntryRows
              legend="Skills"
              description="Each skill needs a logo and a name."
              noun="skill"
              rows={field.state.value}
              errors={field.state.meta.isTouched ? field.state.meta.errors : []}
              inputId={nameId}
              getKey={(skill) => skill.key}
              getName={(skill, index) =>
                skill.skillName.trim() || `skill ${index + 1}`
              }
              onInsert={(index) => field.insertValue(index, emptySkill())}
              onRemove={(index) => field.removeValue(index)}
              renderRow={(index) => (
                <form.AppField name={`skills[${index}].skillLogo`}>
                  {(logo) => (
                    <form.Field name={`skills[${index}].skillName`}>
                      {(name) => {
                        const errorId = `${field.state.value[index].key}-error`
                        const isNameInvalid =
                          name.state.meta.isTouched && !name.state.meta.isValid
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
                              savedLogoId={
                                field.state.value[index].skillLogoCloudinaryId
                              }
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
              )}
            />
          )}
        </form.Field>
      </EntryForm>
    </form.AppForm>
  )
}

export default SkillGroupForm
