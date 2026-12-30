import { editHeroFormSchema } from "./schemas"
import type { BioData, updateBioDataDto, updatedBioDataDto } from "./types"

export type BioField = keyof updatedBioDataDto

/** The first problem with a single field's value, or null when it is valid */
export function getBioFieldError(field: BioField, value: string) {
  const result = editHeroFormSchema.shape[field].safeParse(value)
  return result.success ? null : result.error.issues[0].message
}

const bioFields = Object.keys(editHeroFormSchema.shape) as BioField[]

/** The API replaces every field at once, so send the others back unchanged */
export function mergeBioField(
  bio: BioData,
  field: BioField,
  value: string
): updateBioDataDto {
  const fields = Object.fromEntries(
    bioFields.map((name) => [name, bio[name]])
  ) as updatedBioDataDto

  return { id: bio.id, updatedData: { ...fields, [field]: value } }
}
