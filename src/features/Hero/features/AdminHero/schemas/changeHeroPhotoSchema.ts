import z from "zod"

export const changeHeroPhotoSchema = z.object({
  heroPhoto: z.instanceof(File, {
    message: "Hero photo is required",
  }),
})
