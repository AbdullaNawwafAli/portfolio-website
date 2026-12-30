import z from "zod"

/**
 * A file to upload. Cloudinary also accepts URLs and local paths, so only the
 * content of a file is let through.
 */
export const fileUploadApiSchema = z.object({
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
