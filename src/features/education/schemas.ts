import {
  finishesAfterStart,
  finishRequired,
  finishTooEarly,
  hasFinishOrIsOngoing,
} from "@/schemas/entryDates"
import z from "zod"
import { apiDateSchema, apiOptionalDateSchema } from "@/schemas/apiSchemas"

export const educationFields = z.object({
  institute: z.string().min(1, "Institute is required"),
  study: z.string().min(1, "Study is required"),
  city: z.string().min(1, "City is required"),
  country: z.string().min(1, "Country is required"),
  startDate: z
    .union([z.date(), z.undefined()])
    .refine((v) => v !== undefined, { message: "Start date is required" }),
  finishDate: z.union([z.date(), z.undefined()]),
})

/** The form, where an entry without a finish date has to be marked as ongoing,
    and the city and country are picked together */
export const createEducationSchema = educationFields
  .omit({ city: true, country: true })
  .extend({
    location: z.string().min(1, "Location is required"),
    isOngoing: z.boolean(),
  })
  .refine(hasFinishOrIsOngoing, finishRequired)
  .refine(finishesAfterStart, finishTooEarly)

export const createEducationApiSchema = educationFields.extend({
  startDate: apiDateSchema,
  finishDate: apiOptionalDateSchema,
})

export const updateEducationApiSchema = z.object({
  id: z.uuid(),
  updatedData: createEducationApiSchema,
})
