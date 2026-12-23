import z from "zod"

export const changeResumePdfSchema = z.object({
  resumePdf: z.instanceof(File, {
    message: "resume PDF is required",
  }),
})
