import z from "zod"

/** A change that replaces the whole content of something */
export interface Update<TInput> {
  id: string
  updatedData: TInput
}

export const deleteByIdSchema = z.object({ id: z.uuid() })

/** A date, which arrives as an ISO string. */
export const apiDateSchema = z.iso.datetime().transform((v) => new Date(v))

/**
 * A date that can be left out. Null is let through first, because z.coerce
 * would turn it into 1970.
 */
export const apiOptionalDateSchema = apiDateSchema
  .nullish()
  .transform((v) => v ?? null)

export const cloudinaryIdSchema = z.string().min(1).max(255)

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
