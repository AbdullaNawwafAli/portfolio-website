import { useAppForm } from "@/features/TanstackForm/hooks/hooks"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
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
import { Trash } from "lucide-react"
import { createSkillsSchema } from "../schemas/createSkillsSchema"
import { convertToBase64 } from "@/utils/fileUtils"
import { uploadFileToCloudinaryApi } from "@/services/cloudinary"
import { CldImage } from "next-cloudinary"
import { createSkillsApi, deleteSkillsApi } from "../services/skills"
import {
  SkillGroupData,
  createSkillGroupDataDto,
  deleteSkillGroupDataDto,
} from "../types/skills"

interface SkillGroupCardProps {
  data?: SkillGroupData
  formMode?: boolean
  isAddingNewEntry?: (addNewEntry: boolean) => void
  setIsFormSubmitting?: (isFormSubmitting: boolean) => void
  deleteAllowed?: boolean
}
const SkillGroupCard = ({
  data,
  formMode,
  deleteAllowed,
  isAddingNewEntry,
  setIsFormSubmitting,
}: SkillGroupCardProps) => {
  const queryClient = useQueryClient()
  const { mutate: createSkillRecord } = useMutation({
    mutationFn: (value: createSkillGroupDataDto) => createSkillsApi(value),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["skills"] })
      setIsFormSubmitting?.(false)
      isAddingNewEntry?.(false)
      toast("Skill entry created successfully")
    },
  })

  const { mutate: deleteSkillRecord } = useMutation({
    mutationFn: (id: string | undefined) =>
      deleteSkillsApi({ id: id } as deleteSkillGroupDataDto),
    onSuccess: async () => {
      queryClient.invalidateQueries({ queryKey: ["skills"] })
      toast("Skills entry deleted successfully")
    },
    onError: () => {
      toast.error("Failed to delete Skills entry")
    },
  })

  const form = useAppForm({
    defaultValues: {
      skillGroupName: "",
      skills: [] as { skillName: string; skillLogo: File }[],
    },
    validators: {
      onSubmit: createSkillsSchema,
    },
    onSubmit: async ({ value }) => {
      setIsFormSubmitting?.(true)
      if (value.skills) {
        const skills = await Promise.all(
          value.skills.map(async (skill) => {
            const base64 = await convertToBase64(skill.skillLogo)
            const { publicId: cloudinaryResponse } =
              await uploadFileToCloudinaryApi(base64)

            return {
              skillName: skill.skillName,
              skillLogoCloudinaryId: cloudinaryResponse,
            }
          })
        )

        await createSkillRecord({
          skillGroupName: value.skillGroupName,
          skills,
        } as createSkillGroupDataDto)
      }
    },
  })

  //Form mode when creating a new work entry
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
                {(field) => <field.Input label="Skill Type" />}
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
                          Add skills under this type.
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
                            skillName: "",
                            skillLogo: new File([], ""),
                          })
                        }
                      >
                        Add Skill
                      </Button>
                    </div>
                    <FieldGroup>
                      {(field.state.value ?? []).map((_, index) => (
                        <FieldSet key={index}>
                          <form.AppField name={`skills[${index}].skillName`}>
                            {(innerField) => (
                              <innerField.Input label="Skill Name" />
                            )}
                          </form.AppField>
                          <form.AppField name={`skills[${index}].skillLogo`}>
                            {(innerField) => (
                              <innerField.FileInput label="Skill Logo" />
                            )}
                          </form.AppField>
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

  //default work card
  return (
    <Card>
      <CardHeader>
        <CardTitle>{data?.skillGroupName}</CardTitle>
        <CardAction></CardAction>
      </CardHeader>
      <CardContent>
        {data?.skills.map((skill) => (
          <div key={skill.id} className="flex items-center gap-2">
            <CldImage
              src={skill.skillLogoCloudinaryId as string}
              alt="Skill Logo"
              width={25}
              height={25}
            />
            <div className="font-sans text-md">{skill.skillName}</div>
          </div>
        ))}
      </CardContent>
      {deleteAllowed ? (
        <CardFooter>
          <div className="flex items-center justify-center w-full">
            <Button
              variant="destructive"
              onClick={() => deleteSkillRecord(data?.id)}
            >
              <Trash />
            </Button>
          </div>
        </CardFooter>
      ) : null}
    </Card>
  )
}

export default SkillGroupCard
