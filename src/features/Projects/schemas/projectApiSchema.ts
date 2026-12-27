import { finishTooEarly } from "@/features/Hero/features/EntrySheet/schemas/entryDates"
import { MAX_FEATURED_PROJECTS } from "@/features/Projects/constants/featured"
import {
  finishesAfterStart,
  hasOneThumbnail,
  oneThumbnail,
  projectFields,
  projectMediaFields,
  projectUrlSchema,
} from "@/features/Projects/features/ProjectCreateForm/schemas/createProjectSchema"
import {
  apiDateSchema,
  apiOptionalDateSchema,
  cloudinaryIdSchema,
} from "@/schemas/apiSchemas"
import z from "zod"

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
