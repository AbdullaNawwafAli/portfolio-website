import z from "zod"
import { cloudinaryIdSchema } from "@/schemas/apiSchemas"

/**
 * The form, where a Skill either has a new logo to upload or one that is
 * already on Cloudinary.
 */
export const createSkillsSchema = z.object({
  skillGroupName: z.string().min(1, "Skill group name is required."),
  skills: z
    .array(
      z
        .object({
          key: z.string(),
          id: z.union([z.uuid(), z.undefined()]),
          skillName: z.string().min(1, "Skill name is required."),
          skillLogo: z.union([z.instanceof(File), z.undefined()]),
          skillLogoCloudinaryId: z.union([z.string(), z.undefined()]),
        })
        .refine((skill) => skill.skillLogo || skill.skillLogoCloudinaryId, {
          message: "Skill logo is required",
          path: ["skillLogo"],
        })
    )
    .min(1, "Add at least one skill."),
})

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
