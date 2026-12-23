import { editHeroFormSchema } from "@/features/Hero/features/AdminHero/schemas/editHeroSchema"
import { cloudinaryIdSchema } from "@/schemas/apiSchemas"
import z from "zod"

export const createBioApiSchema = z.object({
  createBioData: editHeroFormSchema.extend({
    bioPictureCloudinaryId: cloudinaryIdSchema,
    resumePdfCloudinaryId: cloudinaryIdSchema,
  }),
})

export const updateBioApiSchema = z.object({
  id: z.uuid(),
  updatedData: editHeroFormSchema,
})
