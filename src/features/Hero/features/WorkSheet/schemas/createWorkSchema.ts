import {
  finishesAfterStart,
  finishRequired,
  finishTooEarly,
  hasFinishOrIsOngoing,
} from "@/features/Hero/features/EntrySheet/schemas/entryDates"
import z from "zod"

export const workFields = z.object({
  companyName: z.string().min(1, "Company name is required"),
  jobTitle: z.string().min(1, "Job title is required"),
  country: z.string().min(1, "Country is required"),
  city: z.string().min(1, "City is required"),
  startDate: z
    .union([z.date(), z.undefined()])
    .refine((v) => v !== undefined, { message: "Start date is required" }),
  finishDate: z.union([z.date(), z.undefined()]),
  responsibilities: z.array(z.string()),
})

/** The form, where an entry without a finish date has to be marked as ongoing,
    and the city and country are picked together */
export const createWorkSchema = workFields
  .omit({ city: true, country: true })
  .extend({
    location: z.string().min(1, "Location is required"),
    isOngoing: z.boolean(),
  })
  .refine(hasFinishOrIsOngoing, finishRequired)
  .refine(finishesAfterStart, finishTooEarly)
