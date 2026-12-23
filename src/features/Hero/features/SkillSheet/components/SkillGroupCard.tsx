import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/ui/shadcn/card"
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
import { SquarePen } from "lucide-react"
import { createSkillsSchema } from "../schemas/createSkillsSchema"
import { convertToBase64 } from "@/utils/fileUtils"
import { uploadFileToCloudinaryApi } from "@/services/cloudinary"
import CloudinaryImage from "@/ui/CloudinaryImage"
import ConfirmDeleteButton from "@/ui/ConfirmDeleteButton"
import {
  createSkillsApi,
  deleteSkillsApi,
  updateSkillsApi,
} from "../services/skills"
import { createSkillGroupDataDto, SkillGroupData } from "../types/skills"
import { useState } from "react"

interface SkillGroupCardProps {
  data?: SkillGroupData
  formMode?: boolean
  onFormClose?: () => void
  setIsFormSubmitting?: (isFormSubmitting: boolean) => void
  editAllowed?: boolean
  onEdit?: () => void
}

interface SkillFormItem {
  key: string
  skillName: string
  skillLogo: File | undefined
  skillLogoCloudinaryId: string | undefined
}

const SkillGroupCard = ({
  data,
  formMode,
  onFormClose,
  setIsFormSubmitting,
  editAllowed,
  onEdit,
}: SkillGroupCardProps) => {
  const queryClient = useQueryClient()
  const { mutateAsync: saveSkillGroup } = useMutation({
    mutationFn: (value: createSkillGroupDataDto) =>
      data
        ? updateSkillsApi({ id: data.id, updatedData: value })
        : createSkillsApi(value),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["skills"] })
      onFormClose?.()
      toast("Skill group saved")
    },
  })

  const { mutate: deleteSkillGroup, isPending: isDeleting } = useMutation({
    mutationFn: (id: string) => deleteSkillsApi({ id }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["skills"] })
      toast("Skill group deleted")
    },
    onError: () => {
      toast.error("Failed to delete skill group. Please try again.")
    },
  })

  const [defaultValues] = useState(() => ({
    skillGroupName: data?.skillGroupName ?? "",
    skills: (data?.skills ?? []).map((skill): SkillFormItem => ({
      key: skill.id,
      skillName: skill.skillName,
      skillLogo: undefined,
      skillLogoCloudinaryId: skill.skillLogoCloudinaryId,
    })),
  }))

  const form = useAppForm({
    defaultValues,
    validators: {
      onSubmit: createSkillsSchema,
    },
    onSubmit: async ({ value }) => {
      setIsFormSubmitting?.(true)
      try {
        const skills = await Promise.all(
          value.skills.map(async (skill) => ({
            skillName: skill.skillName,
            skillLogoCloudinaryId: skill.skillLogo
              ? await uploadLogo(skill.skillLogo)
              : (skill.skillLogoCloudinaryId as string),
          }))
        )

        await saveSkillGroup({ skillGroupName: value.skillGroupName, skills })
      } catch {
        toast.error("Failed to save skill group. Please try again.")
      } finally {
        setIsFormSubmitting?.(false)
      }
    },
  })

  //Form mode when creating or editing a skill group
  if (formMode) {
    return (
      <Card>
        <form
          id="skills-form"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <CardContent>
            <FieldGroup>
              <form.AppField name="skillGroupName">
                {(field) => (
                  <field.Input
                    label="Skill Group"
                    placeholder="e.g. Languages"
                  />
                )}
              </form.AppField>

              <form.Field name="skills" mode="array">
                {(field) => (
                  <FieldSet>
                    <div className="flex justify-between gap-2 items-center">
                      <FieldContent>
                        <FieldLegend variant="label" className="mb-0">
                          Skills
                        </FieldLegend>
                        <FieldDescription>
                          Add skills to this group.
                        </FieldDescription>
                        {field.state.meta.errors && (
                          <FieldError errors={field.state.meta.errors} />
                        )}
                      </FieldContent>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          field.pushValue({
                            key: crypto.randomUUID(),
                            skillName: "",
                            skillLogo: undefined,
                            skillLogoCloudinaryId: undefined,
                          })
                        }
                      >
                        Add Skill
                      </Button>
                    </div>
                    <FieldGroup>
                      {field.state.value.map((skill, index) => (
                        <FieldSet key={skill.key}>
                          <form.AppField name={`skills[${index}].skillName`}>
                            {(innerField) => (
                              <innerField.Input label="Skill Name" />
                            )}
                          </form.AppField>
                          <form.AppField name={`skills[${index}].skillLogo`}>
                            {(innerField) => (
                              <innerField.FileInput
                                label="Skill Logo"
                                accept="image/*"
                                description={
                                  skill.skillLogoCloudinaryId
                                    ? "Leave empty to keep the current logo."
                                    : undefined
                                }
                              />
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
                        </FieldSet>
                      ))}
                    </FieldGroup>
                  </FieldSet>
                )}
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
        <CardTitle>{data.skillGroupName}</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid grid-cols-2 gap-3">
          {data.skills.map((skill) => (
            <li key={skill.id} className="flex items-center gap-2">
              <CloudinaryImage
                src={skill.skillLogoCloudinaryId}
                alt=""
                width={24}
                height={24}
                className="size-6 object-contain"
              />
              {skill.skillName}
            </li>
          ))}
        </ul>
      </CardContent>
      {editAllowed && (
        <CardFooter className="gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onEdit}
            aria-label={`Edit ${data.skillGroupName}`}
          >
            <SquarePen /> Edit
          </Button>
          <ConfirmDeleteButton
            name={data.skillGroupName}
            description="The group, its skills and their logos will be deleted. You can't undo this."
            onConfirm={() => deleteSkillGroup(data.id)}
            disabled={isDeleting}
          />
        </CardFooter>
      )}
    </Card>
  )
}

const uploadLogo = async (file: File): Promise<string> => {
  const { publicId } = await uploadFileToCloudinaryApi(
    await convertToBase64(file)
  )
  return publicId
}

export default SkillGroupCard
