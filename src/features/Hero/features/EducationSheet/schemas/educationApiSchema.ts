import { apiDateSchema, apiOptionalDateSchema } from "@/schemas/apiSchemas"
import z from "zod"
import { educationFields } from "./createEducationSchema"

export const createEducationApiSchema = educationFields.extend({
  startDate: apiDateSchema,
  finishDate: apiOptionalDateSchema,
})

export const updateEducationApiSchema = z.object({
  id: z.uuid(),
  updatedData: createEducationApiSchema,
})
