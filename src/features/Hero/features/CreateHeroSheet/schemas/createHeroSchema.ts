import z from "zod"

export const createHeroSchema = z.object({
  heroPhoto: z.instanceof(File, {
    message: "Hero photo is required",
  }),
  name: z
    .string()
    .min(5, "Name must be at least 5 characters.")
    .max(32, "Name must be at most 32 characters."),
  nameSubtext: z
    .string()
    .min(5, "Name subtext must be at least 5 characters.")
    .max(32, "Name subtext must be at most 32 characters."),
  heroDescription: z
    .string()
    .min(20, "Hero description must be at least 20 characters.")
    .max(200, "Hero description must be at most 200 characters."),
  email: z.email(),
  instagramUrl: z
    .string()
    .min(1, "Instagram URL must be at least 1 character."),
  linkedInUrl: z.string().min(1, "LinkedIn URL must be at least 1 character."),
  githubUrl: z.string().min(1, "GitHub URL must be at least 1 character."),
  resumePdf: z.instanceof(File, {
    message: "Resume is required",
  }),
})
