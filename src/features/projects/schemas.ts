import { finishTooEarly } from "@/schemas/entryDates"
import z from "zod"
import { MAX_FEATURED_PROJECTS } from "./constants"
import {
  apiDateSchema,
  apiOptionalDateSchema,
  cloudinaryIdSchema,
} from "@/schemas/apiSchemas"

export const projectTagSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Tag is required")
    // As long as a skill's name can be
    .max(255, "Tag must be 255 characters or less"),
  skillId: z.uuid().nullable(),
})

export const projectMediaFields = z.object({
  type: z.enum(["img", "vid"]),
  description: z
    .string()
    .trim()
    .max(255, "Caption must be 255 characters or less"),
  alt: z
    .string()
    .trim()
    .min(1, "Alt text is required")
    .max(50, "Alt text must be 50 characters or less"),
  isThumbnail: z.boolean(),
})

// Media either has a new file to upload or is already on Cloudinary
const projectMediaFormItemSchema = projectMediaFields
  .extend({
    key: z.string(),
    file: z.union([z.instanceof(File), z.undefined()]),
    cloudinaryId: z.union([z.string(), z.undefined()]),
  })
  .refine((item) => item.file || item.cloudinaryId, {
    message: "Media file is required",
    path: ["file"],
  })

export const hasOneThumbnail = (media: { isThumbnail: boolean }[]) =>
  media.filter((item) => item.isThumbnail).length === 1

export const oneThumbnail = { message: "Choose one item as the thumbnail" }

export const finishesAfterStart = ({
  startDate,
  finishDate,
}: {
  startDate?: Date
  finishDate?: Date | null
}) => !startDate || !finishDate || finishDate >= startDate

// Only web links, because these end up in an href
export const projectUrlSchema = z
  .url({
    protocol: /^https?$/,
    hostname: z.regexes.domain,
    message: "Enter a full link, such as https://example.com",
  })
  .max(2048, "Link must be 2048 characters or less")

const optionalUrlSchema = z.union([z.literal(""), projectUrlSchema], {
  // Otherwise a union only reports "Invalid input"
  error: "Enter a full link, such as https://example.com",
})

export const projectFields = z.object({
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
  liveUrl: optionalUrlSchema,
  sourceUrl: optionalUrlSchema,
  featured: z.boolean(),
  media: z
    .array(projectMediaFormItemSchema)
    .min(1, "Add at least one photo or video"),
  tags: z.array(projectTagSchema).min(1, "Add at least one tag"),
})

export const createProjectSchema = projectFields.refine(
  finishesAfterStart,
  finishTooEarly
)

export const createProjectApiSchema = projectFields
  .extend({
    startDate: apiDateSchema,
    finishDate: apiOptionalDateSchema,
    liveUrl: projectUrlSchema.nullable(),
    sourceUrl: projectUrlSchema.nullable(),
    media: z
      .array(
        projectMediaFields.extend({
          cloudinaryId: cloudinaryIdSchema,
          description: projectMediaFields.shape.description
            .nullable()
            .transform((v) => v || null),
        })
      )
      .min(1)
      .refine(hasOneThumbnail, oneThumbnail),
  })
  .refine(finishesAfterStart, {
    path: finishTooEarly.path,
    message: finishTooEarly.message,
  })

export const updateProjectApiSchema = z.object({
  id: z.uuid(),
  updatedData: createProjectApiSchema,
})

export const updateFeaturedApiSchema = z.object({
  ids: z
    .array(z.uuid())
    .max(MAX_FEATURED_PROJECTS)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "A project can only be featured once",
    }),
})
