import type z from "zod"
import type {
  createBioApiSchema,
  editHeroFormSchema,
  updateBioApiSchema,
} from "./schemas"

/** The text and links of a Bio */
export type updatedBioDataDto = z.output<typeof editHeroFormSchema>
export type updateBioDataDto = z.output<typeof updateBioApiSchema>
export type createBioDataDto = z.output<
  typeof createBioApiSchema
>["createBioData"]

export interface BioData extends createBioDataDto {
  id: string
}
