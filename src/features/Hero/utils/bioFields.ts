import { editHeroFormSchema } from "@/features/Hero/features/AdminHero/schemas/editHeroSchema"
import {
  BioData,
  updateBioDataDto,
  updatedBioDataDto,
} from "@/features/Hero/types/bioData"

export type BioField = keyof updatedBioDataDto

/** The first problem with a single field's value, or null when it is valid */
export function getBioFieldError(field: BioField, value: string) {
  const result = editHeroFormSchema.shape[field].safeParse(value)
  return result.success ? null : result.error.issues[0].message
}

/** The API replaces every field at once, so send the others back unchanged */
export function mergeBioField(
  bio: BioData,
  field: BioField,
  value: string
): updateBioDataDto {
  return {
    id: bio.id,
    updatedData: {
      greeting: bio.greeting,
      name: bio.name,
      roleIntro: bio.roleIntro,
      nameSubtext: bio.nameSubtext,
      basedIn: bio.basedIn,
      location: bio.location,
      openTo: bio.openTo,
      positions: bio.positions,
      heroDescription: bio.heroDescription,
      email: bio.email,
      instagramUrl: bio.instagramUrl,
      linkedInUrl: bio.linkedInUrl,
      githubUrl: bio.githubUrl,
      [field]: value,
    },
  }
}
