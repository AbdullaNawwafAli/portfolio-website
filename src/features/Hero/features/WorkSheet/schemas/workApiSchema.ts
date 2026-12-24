import { apiDateSchema, apiOptionalDateSchema } from "@/schemas/apiSchemas"
import z from "zod"
import { workFields } from "./createWorkSchema"

export const createWorkApiSchema = workFields.extend({
  startDate: apiDateSchema,
  finishDate: apiOptionalDateSchema,
  responsibilities: z.array(z.string()).default([]),
})

export const updateWorkApiSchema = z.object({
  id: z.uuid(),
  updatedData: createWorkApiSchema,
})
