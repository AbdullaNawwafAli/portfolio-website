import {
  finishesAfterStart,
  finishTooEarly,
  formDates,
} from "@/schemas/entryDates"
import z from "zod"
import { MAX_FEATURED_PROJECTS } from "./constants"
import {
  apiDateSchema,
  apiOptionalDateSchema,
  cloudinaryIdSchema,
  type Update,
} from "@/schemas/apiSchemas"

/** A Tag of a Project. Its text can be as long as the name of a Skill. */
const projectTagSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Tag is required")
    .max(255, "Tag must be 255 characters or less"),
  skillId: z.uuid().nullable(),
})

const projectMediaFields = z.object({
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

/**
 * Media in the form, which either has a new file to upload or is already on
 * Cloudinary.
 */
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

/** Whether exactly one media item is the Thumbnail. */
const hasOneThumbnail = (media: { isThumbnail: boolean }[]) =>
  media.filter((item) => item.isThumbnail).length === 1

const oneThumbnail = { message: "Choose one item as the thumbnail" }

/**
 * A link of a Project. Only web links are allowed, because these end up in an
 * href.
 */
const projectUrlSchema = z
  .url({
    protocol: /^https?$/,
    hostname: z.regexes.domain,
    message: "Enter a full link, such as https://example.com",
  })
  .max(2048, "Link must be 2048 characters or less")

/**
 * A link that can be left empty. It has its own message, because a union only
 * reports "Invalid input".
 */
const optionalUrlSchema = z.union([z.literal(""), projectUrlSchema], {
  error: "Enter a full link, such as https://example.com",
})

const projectFields = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .max(255, "Name must be 255 characters or less"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(1024, "Description must be 1024 characters or less"),
  ...formDates,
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

export const updateFeaturedApiSchema = z.object({
  ids: z
    .array(z.uuid())
    .max(MAX_FEATURED_PROJECTS)
    .refine((ids) => new Set(ids).size === ids.length, {
      message: "A project can only be featured once",
    }),
})

export type ProjectMediaType = "img" | "vid"

export interface ProjectMediaData {
  id: string
  projectId: string
  cloudinaryId: string
  type: ProjectMediaType
  /** An optional caption */
  description: string | null
  alt: string
  order: number
  isThumbnail: boolean
}

export interface ProjectData {
  id: string
  name: string
  description: string
  startDate: Date
  finishDate: Date | null
  liveUrl: string | null
  sourceUrl: string | null
  /** From 1, or null when the project isn't featured */
  featuredPosition: number | null
  tags: ProjectTagData[]
  media: ProjectMediaData[]
}

export interface ProjectTagData {
  id: string
  text: string
  /** Set while the tag is linked to a skill */
  skillId: string | null
  skillLogoCloudinaryId: string | null
}

/** What is saved of a Project, with its Media in display order */
export type createProjectDataDto = z.output<typeof createProjectApiSchema>
export type updateProjectDataDto = Update<createProjectDataDto>
export type ProjectMediaDto = createProjectDataDto["media"][number]
export type ProjectTagDto = createProjectDataDto["tags"][number]
