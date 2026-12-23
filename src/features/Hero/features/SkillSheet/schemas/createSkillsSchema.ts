import z from "zod"

export const createSkillsSchema = z.object({
  skillGroupName: z.string().min(1, "Name must be at least 1 characters."),
  skills: z
    .array(
      z.object({
        skillName: z.string().min(1, "Skill name is required."),
        skillLogo: z.instanceof(File, {
          message: "Skill Logo is required",
        }),
      })
    )
    .min(1, "Add at least one skill."),
})
