import { apiDateSchema, apiOptionalDateSchema } from "@/schemas/apiSchemas"
import z from "zod"
import { createWorkSchema } from "./createWorkSchema"

export const createWorkApiSchema = createWorkSchema.extend({
  startDate: apiDateSchema,
  finishDate: apiOptionalDateSchema,
  responsibilities: z.array(z.string()).default([]),
})

export const updateWorkApiSchema = z.object({
  id: z.uuid(),
  updatedData: createWorkApiSchema,
})
