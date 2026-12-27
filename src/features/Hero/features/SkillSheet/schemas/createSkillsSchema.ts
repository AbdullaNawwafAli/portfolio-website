import z from "zod"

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
          // Set when the skill already has an uploaded logo
          skillLogoCloudinaryId: z.union([z.string(), z.undefined()]),
        })
        .refine((skill) => skill.skillLogo || skill.skillLogoCloudinaryId, {
          message: "Skill logo is required",
          path: ["skillLogo"],
        })
    )
    .min(1, "Add at least one skill."),
})
