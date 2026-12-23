import {
  createProjectSchema,
  projectMediaItemSchema,
} from "@/features/Projects/features/ProjectCreateForm/schemas/createProjectSchema"
import {
  apiDateSchema,
  apiOptionalDateSchema,
  cloudinaryIdSchema,
} from "@/schemas/apiSchemas"
import z from "zod"

export const createProjectApiSchema = createProjectSchema.extend({
  startDate: apiDateSchema,
  finishDate: apiOptionalDateSchema,
  media: z
    .array(
      projectMediaItemSchema
        .omit({ file: true })
        .extend({ cloudinaryId: cloudinaryIdSchema })
    )
    .min(1),
})

export const updateProjectApiSchema = z.object({
  id: z.uuid(),
  updatedData: createProjectApiSchema,
})
