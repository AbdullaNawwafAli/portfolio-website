import { cloudinaryIdSchema } from "@/schemas/apiSchemas"
import z from "zod"

export const createSkillGroupApiSchema = z.object({
  skillGroupName: z.string().min(1).max(255),
  skills: z
    .array(
      z.object({
        id: z.uuid().optional(),
        skillName: z.string().min(1).max(255),
        skillLogoCloudinaryId: cloudinaryIdSchema,
      })
    )
    .min(1),
})

export const updateSkillGroupApiSchema = z.object({
  id: z.uuid(),
  updatedData: createSkillGroupApiSchema,
})
