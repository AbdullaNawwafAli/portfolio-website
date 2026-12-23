import { apiDateSchema, apiOptionalDateSchema } from "@/schemas/apiSchemas"
import z from "zod"
import { createEducationSchema } from "./createEducationSchema"

export const createEducationApiSchema = createEducationSchema.extend({
  startDate: apiDateSchema,
  finishDate: apiOptionalDateSchema,
})

export const updateEducationApiSchema = z.object({
  id: z.uuid(),
  updatedData: createEducationApiSchema,
})
