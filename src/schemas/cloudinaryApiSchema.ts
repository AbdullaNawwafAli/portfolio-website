import z from "zod"

export const fileUploadApiSchema = z.object({
  // Cloudinary also accepts URLs and local paths here; only allow uploads
  base64File: z.string().startsWith("data:"),
  params: z
    .object({
      folder: z.string(),
      resource_type: z.enum(["image", "video"]),
      public_id: z.string().min(1),
      overwrite: z.boolean(),
      invalidate: z.boolean(),
    })
    .partial()
    .default({}),
})
