import z from "zod"

export const projectTagSchema = z
  .string()
  .trim()
  .min(1, "Tag is required")
  .max(100, "Tag must be 100 characters or less")

export const projectMediaDraftSchema = z.object({
  file: z
    .instanceof(File, { message: "Media file is required" })
    .refine((file) => file.size > 0, { message: "Media file is required" }),
  type: z.enum(["img", "vid"]),
  description: z
    .string()
    .min(1, "Description is required")
    .max(255, "Description must be 255 characters or less"),
  alt: z
    .string()
    .min(1, "Alt text is required")
    .max(50, "Alt text must be 50 characters or less"),
})

export const projectMediaItemSchema = projectMediaDraftSchema.extend({
  order: z.number().min(0),
})

// Media either has a new file to upload or is already on Cloudinary
const projectMediaFormItemSchema = projectMediaItemSchema
  .extend({
    file: z.union([z.instanceof(File), z.undefined()]),
    cloudinaryId: z.union([z.string(), z.undefined()]),
  })
  .refine((item) => item.file || item.cloudinaryId, {
    message: "Media file is required",
    path: ["file"],
  })

export const createProjectSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(255, "Name must be 255 characters or less"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(1024, "Description must be 1024 characters or less"),
  startDate: z
    .union([z.date(), z.undefined()])
    .refine((v) => v !== undefined, { message: "Start date is required" }),
  finishDate: z.union([z.date(), z.undefined()]),
  order: z
    .number()
    .int("Order must be a whole number")
    .min(0, "Order must be 0 or greater"),
  featured: z.boolean(),
  media: z
    .array(projectMediaFormItemSchema)
    .min(1, "At least one media item is required"),
  tags: z.array(projectTagSchema).min(1, "At least one tag is required"),
})
